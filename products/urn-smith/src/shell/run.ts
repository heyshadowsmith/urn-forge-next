import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, extname, join, relative, resolve } from "node:path";
import { Worker } from "node:worker_threads";
import { impureTold } from "../scenarios/impure.ts";
import { problemLines } from "../contract/problem-lines.ts";
import { generatedFilesLoadRule, implementationFitsTypesRule, implementationReturnsRule, pureImplementationRule, unforcedTypesRule } from "../contracts/scenario-checking.generated.ts";
import { implementationStubText } from "../emit/typescript/emit.ts";
import type { DomainModel } from "../model/model.ts";
import { type ContractWithFeatures, factsOf, readFeatures } from "../scenarios/domains.ts";
import { type Engine, moduleOf, type Probes, probesOf, runOf, scenarioOutcome, toldApart } from "../scenarios/judge.ts";
import { numbersIn } from "../scenarios/mutate.ts";
import { failedFirst } from "../scenarios/nearest.ts";
import { foundMutants, type GradedFile, type MutantTask, mutantTasks, type Probed, survivorLines } from "../scenarios/mutant-jobs.ts";
import type { Sources } from "../scenarios/purity.ts";
import { forcedTypesIn, misfitsIn, type TypePlace } from "../scenarios/types.ts";
import type { Rule } from "../contracts/runtime.ts";
import { causeLine } from "../scenarios/cause.ts";
import { problem } from "../scenarios/read.ts";
import type { Waiver } from "../scenarios/waivers.ts";
import { INPUT_BUDGET, timeLimit } from "./clock.ts";
import { changedLines, changedSince } from "./git-base.ts";
import { type GateRead, readByGate, sourcesFrom } from "./implementation-files.ts";
import { domainIn, engineFor, sandboxFor } from "./sandbox.ts";

export interface MutantSetup {
  contract: string;
  urn: string;
  models: DomainModel[];
  paths: string[];
  skipped: string[];
  numbers?: string[];
}

export type MutantJob = { turns: string[][]; changed?: { path: string; source: string }; probes?: string[] };

const CLEAN_FACTOR = 3;
const LEAST_LIMIT = 2000;

const POOL = Math.max(1, Math.min(4, availableParallelism() - 1));

const SPENT_HEAP = 512 * 1024 * 1024;

const MOST_HEAP_MB = 2048;

export const workerSpent = (heap: number): boolean => heap > SPENT_HEAP;

interface MutantResult {
  killed: boolean;
  probed?: Probed;
}

export type MutantAnswer = MutantResult & { heap: number };

export const mutantLimit = (clean: number): number => Math.max(LEAST_LIMIT, CLEAN_FACTOR * clean);

export const mutantRunner = async (setup: MutantSetup): Promise<(job: MutantJob) => Promise<MutantResult>> => {
  const byUrn = new Map(setup.models.map((model) => [model.contract.urn, model]));
  const model = byUrn.get(setup.urn);
  if (model === undefined) throw new Error(`no model for ${setup.urn}`);
  const own = { contract: setup.contract, model, byUrn };
  const domain: ContractWithFeatures = { ...own, features: readFeatures(setup.paths.map((path) => ({ path, text: readFileSync(path, "utf8") })), factsOf(own)) };
  const folder = dirname(setup.contract);
  const run = runOf(engineFor(folder), domain);
  const skipped = new Set(setup.skipped);
  let { features } = domain;
  await moduleOf(run, model.contract.domain);
  const known = new Map<string, Probes>();
  const probesFor = async (urns: string[]): Promise<Probes> => {
    const names = Object.entries(model.operations).filter(([, { urn }]) => urns.includes(urn)).map(([name]) => name);
    for (const name of names) if (!known.has(name)) known.set(name, await probesOf(run, domain, name, () => timeLimit(INPUT_BUDGET / 10), setup.numbers));
    const tried = names.flatMap((name) => known.get(name) ?? []);
    return { probes: tried.flatMap(({ probes }) => probes), every: tried.every(({ every }) => every) };
  };
  return async ({ turns, changed, probes }) => {
    if (changed !== undefined && probes !== undefined) {
      const { probes: given, every } = await probesFor(probes);
      const found = await toldApart(runOf(engineFor(folder, new Map([[changed.path, changed.source]])), domain), domain, given);
      return { killed: false, probed: { tried: given.length, every, ...(found === undefined ? {} : { found: { name: found.name, input: found.shown } }) } };
    }
    if (changed === undefined) {
      const outcome = await scenarioOutcome(run, domain, { callImplementation: true, scope: new Set(turns.flat()), skipped });
      return { killed: outcome.lines.length > 0 || run.unwritten.size > 0 };
    }
    try {
      const mutated = runOf(engineFor(folder, new Map([[changed.path, changed.source]])), domain);
      await moduleOf(mutated, model.contract.domain);
      for (const turn of turns) {
        const { lines: [failed] } = await scenarioOutcome(mutated, { ...domain, features }, { callImplementation: true, scope: new Set(turn), firstOnly: true, skipped });
        if (failed === undefined) continue;
        features = failedFirst(features, failed);
        return { killed: true };
      }
      return { killed: mutated.unwritten.size > 0 };
    } catch {
      return { killed: true };
    }
  };
};

const WORKER = new URL(`mutant-worker${extname(import.meta.url)}`, import.meta.url);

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

const PROBE_LIMIT = 5000;

const probesOfTask = ({ turns }: MutantTask): string[] => {
  const nearest = turns.filter((turn) => turn.length === 1).flat();
  return nearest.length > 0 ? nearest : turns.flat();
};

interface Survival {
  survived: boolean[];
  probed: Map<number, Probed>;
}

const survivalOf = async (tasks: MutantTask[], setup: MutantSetup, waived: ReadonlySet<number>): Promise<Survival> => {
  const probed = new Map<number, Probed>();
  const spawn = (): Worker => new Worker(WORKER, { workerData: setup, resourceLimits: { maxOldGenerationSizeMb: MOST_HEAP_MB } });
  const workers = Array.from({ length: Math.min(POOL, tasks.length) }, spawn);
  const clean = new Map<string, number>();
  const survived: boolean[] = [];
  const askedIn = async (slot: number, job: MutantJob, limit: number): Promise<MutantAnswer | undefined> => {
    const answer = await asked(workers[slot]!, job, limit);
    if (answer === undefined || workerSpent(answer.heap)) {
      await workers[slot]!.terminate();
      workers[slot] = spawn();
    }
    return answer;
  };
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
          const changed = { path: file.path, source: mutant.source };
          const answer = await askedIn(slot, { turns, changed }, mutantLimit(clean.get(key) ?? 0));
          survived[index] = answer?.killed === false;
          if (!survived[index] || waived.has(index)) continue;
          const tried = await askedIn(slot, { turns: [], changed, probes: probesOfTask(tasks[index]!) }, PROBE_LIMIT);
          if (tried?.probed !== undefined) probed.set(index, tried.probed);
        }
      }),
    );
  } finally {
    await Promise.all(workers.map((worker) => worker.terminate()));
  }
  return { survived, probed };
};

export interface Challenge {
  errors: string[];
  notes: string[];
  changed: boolean;
  tried: number;
}

export const challengeOf = async (domain: ContractWithFeatures, { leftOut, skipped }: { leftOut: Set<string>; skipped: string[] }, implementation: ImplementationRead, waivers: Waiver[], base: string): Promise<Challenge> => {
  const { model } = domain;
  const { path, sources, gate } = implementation;
  const start = resolve(path);
  const waiversPath = waiversPathOf(domain);
  const gradedFiles = gate().files.map((file): GradedFile => ({ path: file, own: file === start, shown: shownFrom(path)(file), text: sources.get(file) ?? "" }));
  const found = foundMutants(domain, leftOut, gradedFiles, start, waivers, waiversPath);
  const scope = changedSince(domain, path, sources, base);
  const touched = new Map(gradedFiles.map(({ path: file, own, text }) => [file, own ? scope.helperLines : changedLines(file, text, base)]));
  const changed = scope.operations.size > 0 || [...touched.values()].some((lines) => lines.size > 0);
  const tasks = found.graded.size === 0 ? [] : mutantTasks(found, sources.get(start) ?? "", scope, touched);
  if (tasks.length === 0) return { errors: found.lines, notes: [], changed, tried: 0 };
  const fitsTypes = ({ file, mutant }: MutantTask): boolean => gate().fits(new Map([[file.path, mutant.source]]));
  const { survived, probed } = await survivalOf(tasks, { contract: domain.contract, urn: model.contract.urn, models: [model, ...domain.byUrn.values()], paths: domain.features.map((feature) => feature.path), skipped, numbers: [...new Set(gradedFiles.flatMap(({ text }) => numbersIn(text)))] }, new Set(tasks.flatMap(({ mutant }, index) => (found.waived.has(mutant) ? [index] : []))));
  const real = tasks.map((task, index) => survived[index] === true && (found.waived.has(task.mutant) || probed.get(index)?.found !== undefined || fitsTypes(task)));
  const { lines, notes } = survivorLines(tasks, real, found.waived, waiversPath, probed);
  return { errors: [...found.lines, ...lines], notes, changed: true, tried: tasks.length };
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

export const implementationPathOf = (folder: string, model: DomainModel): string => join(folder, `${model.contract.domain}.implementation.ts`);

export const waiversPathOf = ({ contract, model }: ContractWithFeatures): string => join(dirname(contract), `${model.contract.domain}.waivers.yaml`);

export const usedBy = (domain: ContractWithFeatures): DomainModel[] => usedFirst(domain, domain.model).filter(({ contract }) => contract.domain !== "core");

export const needsImplementation = (model: DomainModel): boolean => implementationStubText(model) !== undefined;

export const standInEngine = (folder: string, used: DomainModel[]): Engine =>
  engineFor(folder, new Map(used.flatMap((model): [string, string][] => {
    const text = implementationStubText(model);
    return text === undefined ? [] : [[implementationPathOf(folder, model), text]];
  })));

export const generatedLoadProblem = (folder: string, used: DomainModel[]): string[] => {
  const alone = sandboxFor(folder, new Map(used.map((model) => [implementationPathOf(folder, model), "export const implementation = {};"])));
  for (const path of [join(folder, "runtime.ts"), ...used.map((model) => join(folder, `${model.contract.domain}.generated.ts`))]) {
    const broken = throws(() => alone.load(path));
    if (broken !== undefined) return [...problemLines(path, problem(0, generatedFilesLoadRule)), causeLine(broken.error)];
  }
  return [];
};

export const implementationLoadProblem = (folder: string, used: DomainModel[]): string[] => {
  const sandbox = sandboxFor(folder);
  for (const model of used) {
    const broken = throws(() => domainIn(sandbox, folder, model.contract.domain));
    if (broken !== undefined) return [...problemLines(implementationPathOf(folder, model), problem(0, implementationReturnsRule)), causeLine(broken.error)];
  }
  return [];
};

const typeLines = (places: TypePlace[], rule: Rule, shown: (path: string) => string): string[] =>
  places.flatMap(({ path, line, cause, ...told }) => [...problemLines(`${shown(path)}:${String(line)}`, { ...problem(0, rule), ...told }), ...(cause === undefined ? [] : [`  cause: ${cause}`])]);

const shownFrom = (implementation: string) => (path: string): string => join(dirname(implementation), relative(dirname(resolve(implementation)), path));

export interface ImplementationRead {
  path: string;
  sources: Sources;
  gate: () => GateRead;
}

export const implementationRead = (domain: ContractWithFeatures): ImplementationRead => {
  const path = implementationPathOf(dirname(domain.contract), domain.model);
  const sources = sourcesFrom(path);
  let read: GateRead | undefined;
  return { path, sources, gate: () => (read ??= readByGate(path, sources)) };
};

export const typeProblems = (domain: ContractWithFeatures, { path, sources, gate }: ImplementationRead): string[] => {
  const { written, generated, program } = gate();
  const files = written.filter((file) => sources.has(file));
  const misfits = files.length === 0 ? [] : misfitsIn({ model: domain.model, byUrn: domain.byUrn, start: resolve(path), generated }, files, program());
  return [...typeLines(misfits, implementationFitsTypesRule, shownFrom(path)), ...typeLines(forcedTypesIn(files, sources), unforcedTypesRule, shownFrom(path))];
};

export const purityProblems = ({ gate }: ImplementationRead): string[] => gate().impure.flatMap(({ place, found }) => [...problemLines(place, { ...problem(0, pureImplementationRule), ...impureTold(found) }), causeLine(found)]);
