import { existsSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { Worker } from "node:worker_threads";
import { camel } from "../emit/typescript/names.ts";
import { impureTold } from "../scenarios/impure.ts";
import { problemLines } from "../contract/problem-lines.ts";
import { generatedFilesCurrentRule, generatedFilesLoadRule, generatedFilesPresentRule, implementationFitsTypesRule, implementationPresentRule, implementationReturnsRule, pureImplementationRule, unforcedTypesRule } from "../contracts/scenario-checking.generated.ts";
import { partName } from "../emit/typescript/names.ts";
import type { DomainModel } from "../model/model.ts";
import { type ContractWithFeatures, factsOf, readFeatures } from "../scenarios/domains.ts";
import { moduleOf, propertyLines, type Run, runOf, scenarioOutcome } from "../scenarios/judge.ts";
import { failedFirst } from "../scenarios/nearest.ts";
import { foundMutants, type GradedFile, type MutantTask, mutantTasks, survivorLines } from "../scenarios/mutant-jobs.ts";
import type { Sources } from "../scenarios/purity.ts";
import { forcedTypesIn, misfitsIn, type TypePlace } from "../scenarios/types.ts";
import type { Rule } from "../contracts/runtime.ts";
import { causeLine } from "../scenarios/cause.ts";
import { problem } from "../scenarios/read.ts";
import { INPUT_BUDGET, timeLimit } from "./clock.ts";
import { generatedFilesIn } from "./generated-files.ts";
import { changedLines, changedSince } from "./git-base.ts";
import { readByGate, readWaivers, sourcesFrom } from "./implementation-files.ts";
import { domainIn, engineFor, sandboxFor } from "./sandbox.ts";

export interface MutantSetup {
  contract: string;
  urn: string;
  models: DomainModel[];
  paths: string[];
}

export type MutantJob = { turns: string[][]; changed?: { path: string; source: string } };

const CLEAN_FACTOR = 3;
const LEAST_LIMIT = 2000;

const POOL = Math.max(1, Math.min(4, availableParallelism() - 1));

const SPENT_HEAP = 512 * 1024 * 1024;

const MOST_HEAP_MB = 2048;

export const workerSpent = (heap: number): boolean => heap > SPENT_HEAP;

export type MutantAnswer = { killed: boolean; heap: number };

export const mutantLimit = (clean: number): number => Math.max(LEAST_LIMIT, CLEAN_FACTOR * clean);

export const mutantRunner = async (setup: MutantSetup): Promise<(job: MutantJob) => Promise<boolean>> => {
  const byUrn = new Map(setup.models.map((model) => [model.contract.urn, model]));
  const model = byUrn.get(setup.urn);
  if (model === undefined) throw new Error(`no model for ${setup.urn}`);
  const own = { contract: setup.contract, model, byUrn };
  const domain: ContractWithFeatures = { ...own, features: readFeatures(setup.paths.map((path) => ({ path, text: readFileSync(path, "utf8") })), factsOf(own)) };
  const folder = dirname(setup.contract);
  const run = runOf(engineFor(folder), domain);
  let { features } = domain;
  await moduleOf(run, model.contract.domain);
  return async ({ turns, changed }) => {
    if (changed === undefined) {
      const outcome = await scenarioOutcome(run, domain, true, new Set(turns.flat()));
      return outcome.lines.length > 0 || run.unwritten.size > 0;
    }
    try {
      const mutated = runOf(engineFor(folder, new Map([[changed.path, changed.source]])), domain);
      await moduleOf(mutated, model.contract.domain);
      for (const turn of turns) {
        const { lines: [failed] } = await scenarioOutcome(mutated, { ...domain, features }, true, new Set(turn), true);
        if (failed === undefined) continue;
        features = failedFirst(features, failed);
        return true;
      }
      return mutated.unwritten.size > 0;
    } catch {
      return true;
    }
  };
};

const WORKER = new URL("mutant-worker.ts", import.meta.url);

const asked = (worker: Worker, job: MutantJob, limit: number | undefined): Promise<MutantAnswer | undefined> =>
  new Promise((resolve) => {
    const done = (answer: MutantAnswer | undefined): void => {
      clearTimeout(timer);
      worker.off("message", onMessage);
      worker.off("error", onError);
      worker.off("exit", onExit);
      resolve(answer);
    };
    const onMessage = (answer: MutantAnswer): void => done(answer);
    const onError = (): void => done(undefined);
    const onExit = (): void => done(undefined);
    const timer = limit === undefined ? undefined : setTimeout(() => done(undefined), limit);
    worker.on("message", onMessage);
    worker.on("error", onError);
    worker.on("exit", onExit);
    worker.postMessage(job);
  });

export interface ScenarioRun {
  lines: string[];
  warnings: string[];
  notes: string[];
}

const survivalOf = async (tasks: MutantTask[], setup: MutantSetup): Promise<boolean[]> => {
  const spawn = (): Worker => new Worker(WORKER, { workerData: setup, resourceLimits: { maxOldGenerationSizeMb: MOST_HEAP_MB } });
  const workers = Array.from({ length: Math.min(POOL, tasks.length) }, spawn);
  const clean = new Map<string, number>();
  const survived: boolean[] = [];
  try {
    for (const { scope, key } of tasks) {
      if (clean.has(key)) continue;
      const started = performance.now();
      await asked(workers[0]!, { turns: [scope] }, undefined);
      clean.set(key, performance.now() - started);
    }
    let next = 0;
    await Promise.all(
      workers.map(async (_, slot) => {
        for (let index = next++; index < tasks.length; index = next++) {
          const { file, mutant, turns, key } = tasks[index]!;
          const answer = await asked(workers[slot]!, { turns, changed: { path: file.path, source: mutant.source } }, mutantLimit(clean.get(key) ?? 0));
          if (answer === undefined || workerSpent(answer.heap)) {
            await workers[slot]!.terminate();
            workers[slot] = spawn();
          }
          survived[index] = answer?.killed === false;
        }
      }),
    );
  } finally {
    await Promise.all(workers.map((worker) => worker.terminate()));
  }
  return survived;
};

const mutationLines = async (domain: ContractWithFeatures, troubled: Set<string>, implementation: string, files: string[], sources: Sources, base: string): Promise<Omit<ScenarioRun, "warnings">> => {
  const { model } = domain;
  const start = resolve(implementation);
  const waiversPath = join(dirname(implementation), `${model.contract.domain}.waivers.yaml`);
  const gradedFiles = files.map((path): GradedFile => {
    const own = path === start;
    return { path, own, shown: shownFrom(implementation)(path), text: sources.get(path) ?? "" };
  });
  const found = foundMutants(domain, troubled, gradedFiles, start, readWaivers(waiversPath), waiversPath);
  if (found.graded.size === 0 || found.mutants.length === 0) return { lines: found.lines, notes: [] };
  const changed = changedSince(domain, implementation, sources, base);
  const touched = new Map(gradedFiles.map(({ path, own, text }) => [path, own ? changed.helperLines : changedLines(path, text, base)]));
  const tasks = mutantTasks(found, sources.get(start) ?? "", changed, touched);
  if (tasks.length === 0) return { lines: found.lines, notes: [] };
  const survived = await survivalOf(tasks, { contract: domain.contract, urn: model.contract.urn, models: [model, ...domain.byUrn.values()], paths: domain.features.map(({ path }) => path) });
  const { lines, notes } = survivorLines(tasks, survived, found.waived, waiversPath);
  return { lines: [...found.lines, ...lines], notes };
};

const throws = (load: () => unknown): { error: unknown } | undefined => {
  try {
    load();
    return undefined;
  } catch (error) {
    return { error };
  }
};

const usedFirst = (domain: ContractWithFeatures, model: DomainModel, seen = new Set<DomainModel>()): DomainModel[] => {
  if (seen.has(model)) return [];
  seen.add(model);
  return [...Object.keys(model.uses).flatMap((urn) => usedFirst(domain, domain.byUrn.get(urn) ?? model, seen)), model];
};

const loadProblem = (folder: string, domain: ContractWithFeatures): string[] => {
  const used = usedFirst(domain, domain.model).map((model) => model.contract.domain).filter((name) => name !== "core");
  const implementations = used.map((name) => join(folder, `${name}.implementation.ts`));
  const alone = sandboxFor(folder, new Map(implementations.map((path) => [path, "export const implementation = {};"])));
  for (const path of [join(folder, "runtime.ts"), ...used.map((name) => join(folder, `${name}.generated.ts`))]) {
    const broken = throws(() => alone.load(path));
    if (broken !== undefined) return [...problemLines(path, problem(0, generatedFilesLoadRule)), causeLine(broken.error)];
  }
  const sandbox = sandboxFor(folder);
  for (const [index, name] of used.entries()) {
    const broken = throws(() => domainIn(sandbox, folder, name));
    const path = implementations[index] ?? "";
    if (broken !== undefined) return [...problemLines(path, problem(0, existsSync(path) ? implementationReturnsRule : implementationPresentRule)), causeLine(broken.error)];
  }
  return [];
};

const typeLines = (places: TypePlace[], rule: Rule, shown: (path: string) => string): string[] =>
  places.flatMap(({ path, line, cause, ...told }) => [...problemLines(`${shown(path)}:${String(line)}`, { ...problem(0, rule), ...told }), ...(cause === undefined ? [] : [`  cause: ${cause}`])]);

const shownFrom = (implementation: string) => (path: string): string => join(dirname(implementation), relative(dirname(resolve(implementation)), path));

const generatedFileLines = (domain: ContractWithFeatures, folder: string, paths: string[], callImplementation: boolean, reported: Set<string>): string[] | undefined => {
  const { model, byUrn } = domain;
  const own = join(folder, `${model.contract.domain}.generated.ts`);
  const used = usedFirst(domain, model).toReversed().filter(({ contract }) => contract.domain !== "core");
  const { missing, old } = generatedFilesIn(folder, used, [...byUrn.values(), model]);
  if (!callImplementation && missing.some((path) => path === own || path === join(folder, "runtime.ts"))) return [];
  const [rule, wrong] = missing.length > 0 ? [generatedFilesPresentRule, missing] : [generatedFilesCurrentRule, old];
  const [first] = wrong;
  if (first === undefined) return undefined;
  if (reported.has(first)) return [];
  reported.add(first);
  return problemLines(first, { ...problem(0, rule), ...(missing.length > 0 || old.length < 2 ? {} : { found: `${String(old.length)} old files: ${old.map((path) => basename(path)).join(", ")}` }), fix: `Run urn-smith build --out ${folder} ${paths.join(" ")}` });
};

const unwrittenTold = (urns: string[]): { found: string; fix: string } => ({ found: `not written: ${urns.join(", ")}`, fix: `Write ${urns.map((urn) => camel(partName(urn).name)).join(", ")} in the implementation` });

const runDomain = async (domain: ContractWithFeatures, callImplementation: boolean, base: string, budget: number, paths: string[], reported: Set<string>, warnings: string[], notes: string[]): Promise<string[]> => {
  const folder = dirname(domain.contract);
  const implementation = join(folder, `${domain.model.contract.domain}.implementation.ts`);
  const outdated = generatedFileLines(domain, folder, paths, callImplementation, reported);
  if (outdated !== undefined) return outdated;
  const sources = callImplementation ? sourcesFrom(implementation) : new Map<string, string>();
  const read = callImplementation ? readByGate(implementation, sources) : undefined;
  const shown = shownFrom(implementation);
  const written = read?.written.filter((path) => sources.has(path)) ?? [];
  const misfits = read === undefined || written.length === 0 ? [] : misfitsIn({ model: domain.model, byUrn: domain.byUrn, start: resolve(implementation), generated: read.generated }, written, read.program());
  const forced = typeLines(forcedTypesIn(written, sources), unforcedTypesRule, shown);
  const impure = (read?.impure ?? []).flatMap(({ place, found }) => [...problemLines(place, { ...problem(0, pureImplementationRule), ...impureTold(found) }), causeLine(found)]);
  const refused = [...forced, ...impure];
  if (misfits.length > 0) return [...typeLines(misfits, implementationFitsTypesRule, shown), ...refused];
  let run: Run;
  try {
    run = runOf(engineFor(folder), domain);
    await moduleOf(run, domain.model.contract.domain);
  } catch {
    return [...refused, ...loadProblem(folder, domain)];
  }
  const outcome = await scenarioOutcome(run, domain, callImplementation);
  const { troubled } = outcome;
  if (!callImplementation) return outcome.lines;
  const lines = [...refused, ...outcome.lines];
  const found = await propertyLines(run, domain, troubled, () => timeLimit(budget));
  lines.push(...found.lines);
  warnings.push(...found.warnings);
  for (const urn of found.failed) troubled.add(urn);
  const pathOf = (urn: string): string => join(folder, `${partName(urn).domain}.implementation.ts`);
  for (const path of new Set([...run.unwritten].map(pathOf))) {
    if (reported.has(path)) continue;
    reported.add(path);
    lines.push(...problemLines(path, { ...problem(0, implementationPresentRule), ...unwrittenTold([...run.unwritten].filter((urn) => pathOf(urn) === path)) }));
  }
  const mutation = await mutationLines(domain, troubled, implementation, read?.files ?? [], sources, base);
  lines.push(...mutation.lines);
  notes.push(...mutation.notes);
  return lines;
};

export const scenarioRun = async (domains: ContractWithFeatures[], callImplementation: boolean, base = "HEAD", budget = INPUT_BUDGET, paths = domains.map(({ contract }) => contract)): Promise<ScenarioRun> => {
  const reported = new Set<string>();
  const found = await Promise.all(
    domains.map(async (domain) => {
      const warnings: string[] = [];
      const notes: string[] = [];
      return { lines: await runDomain(domain, callImplementation, base, budget, paths, reported, warnings, notes), warnings, notes };
    }),
  );
  return { lines: found.flatMap(({ lines }) => lines), warnings: found.flatMap(({ warnings }) => warnings), notes: found.flatMap(({ notes }) => notes) };
};

export const scenarioRunLines = async (...given: Parameters<typeof scenarioRun>): Promise<string[]> => (await scenarioRun(...given)).lines;
