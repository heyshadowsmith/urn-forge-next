import { existsSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { Worker } from "node:worker_threads";
import { partName } from "../emit/typescript/part-name.ts";
import { TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import type { DomainModel } from "../model/model.ts";
import { type ContractWithFeatures, factsOf, readFeatures } from "../scenarios/domains.ts";
import { type LoadSeen, loadProblems, missingProblems, unwrittenProblem } from "../scenarios/folder.ts";
import { foundLines, messageOf, moduleOf, propertyLines, type Run, runOf, scenarioOutcome } from "../scenarios/judge.ts";
import { failedFirst } from "../scenarios/nearest.ts";
import { foundMutants, type GradedFile, type MutantTask, mutantTasks, waiverNotes } from "../scenarios/mutant-jobs.ts";
import type { Sources } from "../scenarios/purity.ts";
import { survivorProblems } from "../scenarios/survivors.ts";
import { impureProblem } from "../scenarios/uses.ts";
import { INPUT_BUDGET, timeLimit } from "./clock.ts";
import { changedLines, changedSince } from "./git-base.ts";
import { readByGate, readWaivers, sourcesFrom } from "./implementation-files.ts";
import { domainIn, engineFor, sandboxFor } from "./sandbox.ts";
import { lacksTimeZoneData } from "./time-zone-files.ts";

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
  moduleOf(run, model.contract.domain);
  return async ({ turns, changed }) => {
    if (changed === undefined) {
      const outcome = scenarioOutcome(run, domain, true, new Set(turns.flat()));
      return outcome.lines.length > 0 || run.unwritten.size > 0;
    }
    try {
      const mutated = runOf(engineFor(folder, new Map([[changed.path, changed.source]])), domain);
      moduleOf(mutated, model.contract.domain);
      for (const turn of turns) {
        const { lines: [failed] } = scenarioOutcome(mutated, { ...domain, features }, true, new Set(turn), true);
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
          const { mutant: { path, mutant }, turns, key } = tasks[index]!;
          const answer = await asked(workers[slot]!, { turns, changed: { path, source: mutant.source } }, mutantLimit(clean.get(key) ?? 0));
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
    return { path, own, shown: own ? implementation : join(dirname(implementation), relative(dirname(start), path)), text: sources.get(path) ?? "" };
  });
  const found = foundMutants(domain, troubled, gradedFiles, start, readWaivers(waiversPath), waiversPath);
  if (found.graded.size === 0 || found.mutants.length === 0) return { lines: found.found.flatMap(foundLines), notes: [] };
  const changed = changedSince(domain, implementation, sources, base);
  const touched = new Map(gradedFiles.map(({ path, own, text }) => [path, own ? changed.helperLines : changedLines(path, text, base)]));
  const tasks = mutantTasks(found, sources.get(start) ?? "", changed, touched);
  if (tasks.length === 0) return { lines: found.found.flatMap(foundLines), notes: [] };
  const survived = await survivalOf(tasks, { contract: domain.contract, urn: model.contract.urn, models: [model, ...domain.byUrn.values()], paths: domain.features.map(({ path }) => path) });
  const ran = tasks.map(({ mutant }, index) => ({ mutant, survived: survived[index] === true }));
  return { lines: [...found.found, ...survivorProblems(waiversPath, ran, found.waived)].flatMap(foundLines), notes: waiverNotes(waiversPath, ran, found.waived) };
};

const causeIn = (load: () => unknown): { cause?: string } => {
  try {
    load();
    return {};
  } catch (error) {
    return { cause: messageOf(error) };
  }
};

const usedFirst = (domain: ContractWithFeatures, model: DomainModel, seen = new Set<DomainModel>()): DomainModel[] => {
  if (seen.has(model)) return [];
  seen.add(model);
  return [...Object.keys(model.uses).flatMap((urn) => usedFirst(domain, domain.byUrn.get(urn) ?? model, seen)), model];
};

const loadsOf = function* (folder: string, domain: ContractWithFeatures): Generator<LoadSeen> {
  const used = usedFirst(domain, domain.model).map((model) => model.contract.domain).filter((name) => name !== "core");
  const named = used.map((name) => ({ name, path: join(folder, `${name}.implementation.ts`) }));
  const seen = (path: string, written: boolean, load: () => unknown): LoadSeen => ({ path, written, present: existsSync(path), ...causeIn(load) });
  const alone = sandboxFor(folder, new Map(named.map(({ path }) => [path, "export const implementation = {};"])));
  for (const path of [join(folder, "runtime.ts"), ...used.map((name) => join(folder, `${name}.generated.ts`))]) yield seen(path, false, () => alone.load(path));
  const sandbox = sandboxFor(folder);
  for (const { name, path } of named) yield seen(path, true, () => domainIn(sandbox, folder, name));
};

const runDomain = async (domain: ContractWithFeatures, callImplementation: boolean, base: string, budget: number, reported: Set<string>, warnings: string[], notes: string[]): Promise<string[]> => {
  const folder = dirname(domain.contract);
  const implementation = join(folder, `${domain.model.contract.domain}.implementation.ts`);
  const gen = join(folder, `${domain.model.contract.domain}.generated.ts`);
  const built = [gen, join(folder, "runtime.ts")].map((path) => ({ path: gen, present: existsSync(path) }));
  const zones = join(folder, TIME_ZONE_FILE);
  const missing = missingProblems(folder, domain.contract, built);
  if (missing.length === 0 && callImplementation) missing.push(...missingProblems(folder, domain.contract, [{ path: zones, present: !lacksTimeZoneData(folder, domain.model.contract.domain) }]));
  if (missing.length > 0) return callImplementation ? missing.flatMap(foundLines) : [];
  const sources = callImplementation ? sourcesFrom(implementation) : new Map<string, string>();
  const read = callImplementation ? readByGate(implementation, sources) : { files: [], impure: [] };
  const impure = read.impure.flatMap((use) => foundLines(impureProblem(use)));
  let run: Run;
  try {
    run = runOf(engineFor(folder), domain);
    moduleOf(run, domain.model.contract.domain);
  } catch {
    return [...impure, ...loadProblems(loadsOf(folder, domain)).flatMap(foundLines)];
  }
  const outcome = scenarioOutcome(run, domain, callImplementation);
  const { troubled } = outcome;
  if (!callImplementation) return outcome.lines;
  const lines = [...impure, ...outcome.lines];
  const found = propertyLines(run, domain, troubled, () => timeLimit(budget));
  lines.push(...found.lines);
  warnings.push(...found.warnings);
  for (const urn of found.failed) troubled.add(urn);
  const pathOf = (urn: string): string => join(folder, `${partName(urn).domain}.implementation.ts`);
  for (const path of new Set([...run.unwritten].map(pathOf))) {
    if (reported.has(path)) continue;
    reported.add(path);
    lines.push(...foundLines(unwrittenProblem(path, [...run.unwritten].filter((urn) => pathOf(urn) === path))));
  }
  const mutation = await mutationLines(domain, troubled, implementation, read.files, sources, base);
  lines.push(...mutation.lines);
  notes.push(...mutation.notes);
  return lines;
};

export const scenarioRun = async (domains: ContractWithFeatures[], callImplementation: boolean, base = "HEAD", budget = INPUT_BUDGET): Promise<ScenarioRun> => {
  const reported = new Set<string>();
  const found = await Promise.all(
    domains.map(async (domain) => {
      const warnings: string[] = [];
      const notes: string[] = [];
      return { lines: await runDomain(domain, callImplementation, base, budget, reported, warnings, notes), warnings, notes };
    }),
  );
  return { lines: found.flatMap(({ lines }) => lines), warnings: found.flatMap(({ warnings }) => warnings), notes: found.flatMap(({ notes }) => notes) };
};

export const scenarioRunLines = async (...given: Parameters<typeof scenarioRun>): Promise<string[]> => (await scenarioRun(...given)).lines;
