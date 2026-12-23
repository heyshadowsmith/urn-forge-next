import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { type Document, parseDocument, stringify, visit } from "yaml";
import { INPUT_BUDGET, within } from "../value-generator/budget.ts";
import { type Checker, plainOf, propertyInputsOf, seeded } from "../value-generator/value-generator.ts";
import { scenarioMatchesCompiledBodyRule, builtFilesPresentRule, builtFilesLoadRule, inputsInTimeRule, implementationPresentRule, plainNumberRule, generatedInputsPassRule, pureImplementationRule, implementationReturnsRule, outputKeepsRulesRule, stepValueFitsTypeRule, passingScenarioRule, killedMutantRule, neededWaiverRule, wellFormedWaiverRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type BodyModel, conditionsOf, type DomainModel, type OperationModel, type TypeModel } from "../model/model.ts";
import { operationGaps } from "./coverage.ts";
import { problemLines } from "../contract/check-set.ts";
import { type ContractWithFeatures, partsOf } from "./folder.ts";
import { changedLines, changedSince } from "./changed.ts";
import { changeOf, type Mutant, mutantsOf } from "./mutate.ts";
import { nearestTo, turnsOf } from "./nearest.ts";
import { readByGate } from "./purity.ts";
import { causeLine, problem, readFeature } from "./read.ts";
import { readWaivers, type Waiver, waives } from "./waivers.ts";
import { type GeneratedModule, type Sandbox, sandboxFor } from "./sandbox.ts";
import { cycleIn, NOT_WRITTEN, type Rule } from "../contracts/runtime.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

const same = (left: unknown, right: unknown): boolean => {
  if (typeof (left as { equals?: unknown } | null)?.equals === "function") return typeof (right as { equals?: unknown } | null)?.equals === "function" && (left as Runtime.Decimal).equals(right as Runtime.Decimal);
  if (Array.isArray(left)) return Array.isArray(right) && left.length === right.length && left.every((item, index) => same(item, right[index]));
  if (typeof left === "object" && left !== null) {
    if (typeof right !== "object" || right === null || Array.isArray(right)) return false;
    const keys = Object.keys(left);
    return keys.length === Object.keys(right).length && keys.every((key) => same((left as GeneratedModule)[key], (right as GeneratedModule)[key]));
  }
  return Object.is(left, right);
};


interface Run {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
  folder: string;
  sandbox: Sandbox;
  unwritten: Set<string>;
}

const runIn = (folder: string, overrides?: Map<string, string>): Run => {
  const sandbox = sandboxFor(folder, overrides);
  return { rt: sandbox.load(join(folder, "runtime.ts")) as unknown as typeof Runtime, modules: new Map(), folder, sandbox, unwritten: new Set() };
};

type NumberRead = { ok: true; value: unknown } | { ok: false; rule?: typeof plainNumberRule };

const plainJs = (document: Document): NumberRead => {
  try {
    return { ok: true, value: document.toJS() as unknown };
  } catch {
    return { ok: false };
  }
};

const yamlOf = (run: Run, text: string): NumberRead => {
  const document = parseDocument(text);
  if (document.errors.length > 0) return { ok: false };
  let plain = true;
  let ends = true;
  visit(document, {
    Alias(_key, node, path) {
      const target = node.resolve(document);
      if (target !== undefined && path.includes(target)) ends = false;
    },
    Scalar(_key, node) {
      if (typeof node.value !== "number") return;
      const exact = run.rt.Decimal.read(node.source ?? "");
      if (exact === undefined) plain = false;
      else node.value = exact;
    },
  });
  if (!plain) return { ok: false, rule: plainNumberRule };
  return ends ? plainJs(document) : { ok: false };
};

const unread = (read: NumberRead): typeof plainNumberRule => (!read.ok && read.rule !== undefined ? read.rule : stepValueFitsTypeRule);

const moduleOf = async (run: Run, domain: string): Promise<GeneratedModule> => {
  const known = run.modules.get(domain);
  if (known !== undefined) return known;
  const loaded = domainIn(run.sandbox, run.folder, domain);
  run.modules.set(domain, loaded);
  return loaded;
};

const domainIn = (sandbox: Sandbox, folder: string, domain: string): GeneratedModule => {
  const implementation = join(folder, `${domain}.implementation.ts`);
  if (existsSync(implementation)) sandbox.load(implementation);
  return sandbox.load(join(folder, `${domain}.generated.ts`));
};

const callOf = (run: Run, domain: string, name: string) => (input: unknown): unknown => {
  const call = domainIn(run.sandbox.fresh(), run.folder, domain)[camel(name)] as (input: unknown) => unknown;
  return call(run.sandbox.enter(input));
};

const schemaOf = async (run: Run, type: TypeModel): Promise<Schema | undefined> => {
  if ("kind" in type) return run.rt[type.kind]();
  if ("ref" in type) {
    const { domain, name } = partName(type.ref);
    const schema = (await moduleOf(run, domain))[`${pascal(name)}Schema`];
    return typeof schema === "object" && schema !== null ? (schema as Schema) : undefined;
  }
  return undefined;
};

const decimals = (run: Run, value: unknown): unknown => {
  if (typeof value === "number") return run.rt.Decimal.of(String(value));
  if (value instanceof run.rt.Decimal) return value;
  if (Array.isArray(value)) return value.map((item) => decimals(run, item));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decimals(run, item)]));
  return value;
};

const noteUnwritten = (run: Run, issues: Runtime.RuleIssue[]): boolean => {
  const found = issues.flatMap(({ unwritten }) => unwritten ?? []);
  for (const operation of found) run.unwritten.add(operation);
  return found.length > 0;
};

const isUnwritten = (run: Run, error: unknown): boolean => {
  if (!(error instanceof run.rt.Failure)) return false;
  if (error.reason !== NOT_WRITTEN) return noteUnwritten(run, error.issues);
  run.unwritten.add(error.operation);
  return true;
};

const checked = async (run: Run, type: TypeModel, value: unknown): Promise<{ ok: true; value: unknown } | { ok: false; rules: string[]; unwritten?: boolean }> => {
  const schema = await schemaOf(run, type);
  if (schema === undefined && cycleIn(value) !== undefined) return { ok: false, rules: ["urn:urn-smith:core:rule:value-fits-type"] };
  if (schema === undefined) return { ok: true, value: run.sandbox.enter(decimals(run, value)) };
  const parsed = run.rt.parse(schema, run.sandbox.enter(value));
  noteUnwritten(run, parsed.warnings);
  return parsed.ok ? { ok: true, value: parsed.value } : { ok: false, rules: parsed.issues.map((issue) => issue.rule), unwritten: noteUnwritten(run, parsed.issues) };
};

const failedAs = (run: Run, error: unknown, operation: string): boolean => error instanceof run.rt.Failure && error.operation === operation && error.issues.length === 0 && error.reason !== NOT_WRITTEN;

const refusedBy = (run: Run, error: unknown): string[] => (error instanceof run.rt.Failure ? error.issues.map((issue) => issue.rule) : []);

const modelOf = (domain: ContractWithFeatures, contract: string): DomainModel | undefined => domain.byUrn.get(contract) ?? (domain.model.contract.urn === contract ? domain.model : undefined);

const operationOf = (domain: ContractWithFeatures, urn: string): OperationModel | undefined => {
  const { contract, name } = partName(urn);
  return modelOf(domain, contract)?.operations[name];
};

const refsOf = (type: TypeModel | undefined): string[] => (type === undefined ? [] : [...JSON.stringify(type).matchAll(/"ref":"([^"]*)"/gu)].map((found) => found[1] ?? ""));

const checksOf = (domain: ContractWithFeatures, definition: string): Set<string> => {
  const checks = new Set<string>();
  const seen = new Set<string>();
  const addCheck = (urn: string): void => {
    if (checks.has(urn)) return;
    checks.add(urn);
    const operation = operationOf(domain, urn);
    if (operation !== undefined && operation.body !== "none") for (const called of callsOf(operation.body)) addCheck(called);
  };
  const visit = (urn: string): void => {
    if (seen.has(urn)) return;
    seen.add(urn);
    const { contract, name } = partName(urn);
    const found = modelOf(domain, contract)?.definitions[name];
    if (found === undefined) return;
    for (const use of found.rules) {
      const rule = partName(use.rule);
      const check = modelOf(domain, rule.contract)?.rules[rule.name]?.check;
      if (check !== undefined) addCheck(check);
    }
    const types = [found.narrows, found.items, found.keys, found.values, ...Object.values(found.properties ?? {}).map((property) => property.type), ...Object.values(found.variants ?? {}).map((variant) => variant.type)];
    for (const type of types) for (const ref of refsOf(type)) visit(ref);
  };
  visit(definition);
  return checks;
};

const CORE = "urn:urn-smith:core";

const callsOf = (body: BodyModel): string[] => {
  if ("call" in body) return [body.call, ...Object.values(body.with).flatMap(callsOf)];
  if ("let" in body) return [...callsOf(body.value), ...callsOf(body.in)];
  if ("make" in body) return Object.values(body.properties).flatMap(callsOf);
  if ("apply" in body) return [...callsOf(body.apply), ...Object.values(body.with).flatMap(callsOf)];
  if ("gives" in body) return callsOf(body.gives);
  return [];
};

const pure = (domain: ContractWithFeatures, operation: OperationModel, seen: Set<string>): boolean => {
  if (operation.body === "none" || seen.has(operation.urn)) return operation.body !== "none";
  seen.add(operation.urn);
  return callsOf(operation.body).every((urn) => {
    if (partName(urn).contract === CORE) return true;
    const called = operationOf(domain, urn);
    return called !== undefined && pure(domain, called, seen);
  });
};

const decided = (domain: ContractWithFeatures, operation: OperationModel): boolean =>
  conditionsOf(operation).every((urn) => {
    if (partName(urn).contract === CORE) return true;
    const condition = operationOf(domain, urn);
    return condition !== undefined && pure(domain, condition, new Set());
  });

const PROPERTY_INPUTS = 100;

const syncChecker = (run: Run): Checker => (type, value) => {
  if (!("ref" in type) || Object.keys(type.arguments).length > 0) return undefined;
  const { domain, name } = partName(type.ref);
  const schema = run.modules.get(domain)?.[`${pascal(name)}Schema`];
  if (typeof schema !== "object" || schema === null) return undefined;
  const parsed = run.rt.parse(schema as Schema, run.sandbox.enter(plainOf(value, (decimal) => run.rt.Decimal.of(decimal))));
  if (parsed.ok) return [];
  noteUnwritten(run, parsed.issues);
  return parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

const propertyLines = async (run: Run, domain: ContractWithFeatures, troubled: Set<string>, budget: number): Promise<{ lines: string[]; failed: string[] }> => {
  const { model } = domain;
  for (const used of [model, ...Object.keys(model.uses).flatMap((urn) => domain.byUrn.get(urn) ?? [])]) await moduleOf(run, used.contract.domain).catch(() => undefined);
  const module = await moduleOf(run, model.contract.domain);
  const lines: string[] = [];
  const failed: string[] = [];
  for (const [name, operation] of Object.entries(model.operations)) {
    if (operation.body !== "none" || troubled.has(operation.urn)) continue;
    const call = callOf(run, model.contract.domain, name);
    const pick = module[`${camel(name)}OutputName`];
    const random = seeded(`${model.contract.urn}@${model.contract.version}#${name}`);
    const inputs = within(budget, () => propertyInputsOf(domain.byUrn, operation.input, syncChecker(run), random, PROPERTY_INPUTS));
    if (inputs === undefined) {
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, problem(0, inputsInTimeRule)));
      continue;
    }
    for (const input of inputs.made) {
      const given = await checked(run, operation.input, plainOf(input, (decimal) => run.rt.Decimal.of(decimal)));
      if (!given.ok) continue;
      if (typeof pick === "function") {
        try {
          (pick as (value: unknown) => unknown)(given.value);
        } catch (error) {
          if (decided(domain, operation) || (error instanceof run.rt.Failure && error.operation === operation.urn)) continue;
        }
      }
      let passed: boolean;
      try {
        const result = call(given.value);
        const [only] = operation.outputs;
        const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
        const declared = operation.outputs.find((output) => output.name === actual.output);
        passed = declared !== undefined && (declared.value === undefined || (await checked(run, declared.value, actual.value)).ok);
      } catch (error) {
        if (isUnwritten(run, error)) {
          failed.push(operation.urn);
          break;
        }
        passed = failedAs(run, error, operation.urn);
      }
      if (passed) continue;
      failed.push(operation.urn);
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, problem(0, generatedInputsPassRule)), `  input: ${stringify(plainOf(input, Number), { collectionStyle: "flow" }).trim()}`);
      break;
    }
  }
  return { lines, failed };
};

interface Outcome {
  lines: string[];
  troubled: Set<string>;
}

const scenarioOutcome = async (run: Run, domain: ContractWithFeatures, callImplementation: boolean, scope?: Set<string>, firstOnly = false): Promise<Outcome> => {
  const lines: string[] = [];
  const troubled = new Set<string>();
  let current: string | undefined;
  const report = (place: string, rule: Rule): void => {
    lines.push(...problemLines(place, problem(0, rule)));
    if (current !== undefined) troubled.add(current);
  };
  const waits = (found: { ok: boolean; unwritten?: boolean }): boolean => {
    if (found.unwritten === true && current !== undefined) troubled.add(current);
    return found.unwritten === true;
  };
  for (const { path, read } of domain.features) {
    if (read.problems.length > 0) troubled.add(`${domain.model.contract.urn}:operation:${basename(path, ".feature")}`);
    for (const scenario of read.feature?.scenarios ?? []) {
      if (firstOnly && lines.length > 0) return { lines, troubled };
      const { when, then } = scenario;
      const reached = when.kind === "check" ? [...checksOf(domain, when.definition)] : [when.operation];
      if (scope !== undefined && !reached.some((operation) => scope.has(operation))) continue;
      current = when.kind === "check" ? undefined : when.operation;
      const at = (line: Runtime.Decimal): string => `${path}:${line.toString()}`;
      if (when.kind === "check") {
        const value = yamlOf(run, when.value ?? "");
        if (!value.ok) {
          report(at(when.line), unread(value));
          continue;
        }
        const result = await checked(run, { ref: when.definition, arguments: {} }, value.value);
        if (waits(result)) continue;
        if (then.kind !== "value-refused" || result.ok || !result.rules.includes(then.rule)) report(at(then.line), stepValueFitsTypeRule);
        continue;
      }
      const operation = operationOf(domain, when.operation);
      if (then.kind === "input-refused") {
        const value = yamlOf(run, when.input ?? "");
        if (operation === undefined || !value.ok) {
          report(at(when.line), unread(value));
          continue;
        }
        const result = await checked(run, operation.input, value.value);
        if (waits(result)) continue;
        if (!result.ok) {
          if (!result.rules.includes(then.rule)) report(at(then.line), stepValueFitsTypeRule);
          continue;
        }
        if (!callImplementation) continue;
        const { domain: owner, name } = partName(when.operation);
        const call = callOf(run, owner, name);
        try {
          call(result.value);
          report(at(then.line), stepValueFitsTypeRule);
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else if (!refusedBy(run, error).includes(then.rule)) report(at(then.line), stepValueFitsTypeRule);
        }
        continue;
      }
      if (then.kind === "fails") {
        const input = yamlOf(run, when.input ?? "");
        const given = operation === undefined || !input.ok ? { ok: false as const } : await checked(run, operation.input, input.value);
        if (waits(given)) continue;
        if (!given.ok || operation === undefined) {
          report(at(when.line), unread(input));
          continue;
        }
        const compiled = operation.body !== "none" && pure(domain, operation, new Set());
        if (!compiled && !callImplementation) continue;
        const { domain: owner, name } = partName(when.operation);
        const call = callOf(run, owner, name);
        try {
          call(given.value);
          report(at(scenario.line), compiled ? scenarioMatchesCompiledBodyRule : passingScenarioRule);
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else if (compiled) {
            if (!(error instanceof run.rt.Failure) || error.issues.length > 0) report(at(scenario.line), scenarioMatchesCompiledBodyRule);
          } else if (!failedAs(run, error, when.operation)) report(at(scenario.line), error instanceof run.rt.Failure && error.issues.length > 0 ? outputKeepsRulesRule : implementationReturnsRule);
        }
        continue;
      }
      if (then.kind !== "output" && then.kind !== "no-value-output") continue;
      const declared = operation?.outputs.find((output) => output.name === then.output);
      const input = yamlOf(run, when.input ?? "");
      const given = operation === undefined || !input.ok ? { ok: false as const } : await checked(run, operation.input, input.value);
      if (waits(given)) continue;
      if (!given.ok || operation === undefined) {
        report(at(when.line), unread(input));
        continue;
      }
      const expectedText = yamlOf(run, then.kind === "output" ? (then.expected ?? "") : "");
      const expected = declared === undefined || !expectedText.ok ? { ok: false as const } : declared.value === undefined ? { ok: true as const, value: undefined } : await checked(run, declared.value, expectedText.value);
      if (waits(expected)) continue;
      if (!expected.ok || declared === undefined) {
        report(at(then.line), unread(expectedText));
        continue;
      }
      const { domain: owner, name } = partName(when.operation);
      const pick = (await moduleOf(run, owner))[`${camel(name)}OutputName`];
      const fixed = decided(domain, operation);
      if (!fixed && !callImplementation) continue;
      if (typeof pick === "function") {
        let picked: unknown;
        try {
          picked = (pick as (input: unknown) => unknown)(given.value);
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else if (fixed || (error instanceof run.rt.Failure && error.operation === operation.urn)) report(at(when.line), stepValueFitsTypeRule);
          else report(at(scenario.line), implementationReturnsRule);
          continue;
        }
        if (picked !== then.output) {
          if (fixed) report(at(then.line), stepValueFitsTypeRule);
          else report(at(scenario.line), passingScenarioRule);
          continue;
        }
      }
      const call = callOf(run, owner, name);
      if (operation.body !== "none" && pure(domain, operation, new Set())) {
        let gave: unknown;
        try {
          gave = call(given.value);
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else report(at(scenario.line), scenarioMatchesCompiledBodyRule);
          continue;
        }
        const value = declared.value === undefined ? { ok: true as const, value: undefined } : await checked(run, declared.value, gave);
        if (waits(value)) continue;
        if (!value.ok || !same(value.value, expected.value)) report(at(scenario.line), scenarioMatchesCompiledBodyRule);
        continue;
      }
      if (!callImplementation) continue;
      let result: unknown;
      try {
        result = call(given.value);
      } catch (error) {
        if (isUnwritten(run, error)) troubled.add(when.operation);
        else report(at(scenario.line), error instanceof run.rt.Failure && error.issues.length > 0 ? outputKeepsRulesRule : implementationReturnsRule);
        continue;
      }
      const [only] = operation.outputs;
      const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
      if (actual.output !== then.output) {
        report(at(scenario.line), passingScenarioRule);
        continue;
      }
      if (declared.value === undefined) continue;
      const gave = await checked(run, declared.value, actual.value);
      if (waits(gave)) continue;
      if (!gave.ok) report(at(scenario.line), outputKeepsRulesRule);
      else if (!same(gave.value, expected.value)) report(at(scenario.line), passingScenarioRule);
    }
  }
  return { lines, troubled };
};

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

export const workerSpent = (heap: number): boolean => heap > SPENT_HEAP;

export type MutantAnswer = { killed: boolean; heap: number };

export const mutantLimit = (clean: number): number => Math.max(LEAST_LIMIT, CLEAN_FACTOR * clean);

export const mutantRunner = async (setup: MutantSetup): Promise<(job: MutantJob) => Promise<boolean>> => {
  const byUrn = new Map(setup.models.map((model) => [model.contract.urn, model]));
  const model = byUrn.get(setup.urn);
  if (model === undefined) throw new Error(`no model for ${setup.urn}`);
  const parts = partsOf(model, byUrn);
  const domain: ContractWithFeatures = { contract: setup.contract, model, byUrn, features: setup.paths.map((path) => ({ path, read: readFeature(readFileSync(path, "utf8"), parts) })) };
  const folder = dirname(setup.contract);
  const run = runIn(folder);
  await moduleOf(run, model.contract.domain);
  return async ({ turns, changed }) => {
    if (changed === undefined) {
      const outcome = await scenarioOutcome(run, domain, true, new Set(turns.flat()));
      return outcome.lines.length > 0 || run.unwritten.size > 0;
    }
    try {
      const mutated = runIn(folder, new Map([[changed.path, changed.source]]));
      await moduleOf(mutated, model.contract.domain);
      for (const turn of turns) {
        const outcome = await scenarioOutcome(mutated, domain, true, new Set(turn), true);
        if (outcome.lines.length > 0) return true;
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
  notes: string[];
}

const mutationLines = async (domain: ContractWithFeatures, troubled: Set<string>, implementation: string, files: string[], base: string): Promise<ScenarioRun> => {
  const { model } = domain;
  const gaps = operationGaps(domain);
  const graded = new Map<string, string>();
  for (const [name, operation] of Object.entries(model.operations)) {
    if (operation.body === "none" && !troubled.has(operation.urn) && !gaps.has(operation.urn)) graded.set(camel(name), operation.urn);
  }
  const waiversPath = join(dirname(implementation), `${model.contract.domain}.waivers.yaml`);
  const { waivers, malformed } = readWaivers(waiversPath);
  const lines = malformed.flatMap((line) => problemLines(`${waiversPath}:${String(line)}`, problem(0, wellFormedWaiverRule)));
  const unneeded = (waiver: Waiver): string[] => problemLines(`${waiversPath}:${String(waiver.line)}`, problem(0, neededWaiverRule));
  const mutants = files.flatMap((path) => mutantsOf(readFileSync(path, "utf8")).map((mutant) => ({ path, own: path === resolve(implementation), mutant })));
  const waived = new Map<Mutant, Waiver>();
  for (const waiver of waivers) {
    const found = mutants.find(({ path, mutant }) => path === resolve(dirname(implementation), waiver.file ?? basename(implementation)) && waives(waiver, mutant));
    if (found === undefined || waived.has(found.mutant)) lines.push(...unneeded(waiver));
    else waived.set(found.mutant, waiver);
  }
  if (graded.size === 0 || mutants.length === 0) return { lines, notes: [] };
  const setup: MutantSetup = { contract: domain.contract, urn: model.contract.urn, models: [model, ...domain.byUrn.values()], paths: domain.features.map(({ path }) => path) };
  const spawn = (): Worker => new Worker(WORKER, { workerData: setup });
  const changed = changedSince(domain, implementation, base);
  const touched = new Map(files.map((path) => [path, path === resolve(implementation) ? changed.helperLines : changedLines(path, base)]));
  const nearest = nearestTo(readFileSync(implementation, "utf8"));
  const jobs = mutants.flatMap(({ path, own, mutant }) => {
    const owned = own && mutant.operation;
    const operation = owned ? graded.get(mutant.function) : undefined;
    if (owned && operation === undefined) return [];
    const isChanged = operation === undefined ? touched.get(path)?.has(mutant.line) === true : changed.operations.has(operation);
    if (!isChanged && !waived.has(mutant)) return [];
    const scope = operation === undefined ? [...graded.values()] : [operation];
    const turns = turnsOf(scope, own && !owned ? nearest(mutant.line).flatMap((name) => graded.get(name) ?? []) : []);
    return [{ path, shown: own ? implementation : join(dirname(implementation), relative(dirname(resolve(implementation)), path)), mutant, turns, scope, key: scope.join(" ") }];
  });
  if (jobs.length === 0) return { lines, notes: [] };
  const workers = Array.from({ length: Math.min(POOL, jobs.length) }, spawn);
  const clean = new Map<string, number>();
  const survived: boolean[] = [];
  try {
    for (const { scope, key } of jobs) {
      if (clean.has(key)) continue;
      const started = performance.now();
      await asked(workers[0]!, { turns: [scope] }, undefined);
      clean.set(key, performance.now() - started);
    }
    let next = 0;
    await Promise.all(
      workers.map(async (_, slot) => {
        for (let index = next++; index < jobs.length; index = next++) {
          const { path, mutant, turns, key } = jobs[index]!;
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
  const notes: string[] = [];
  for (const [index, { shown, mutant }] of jobs.entries()) {
    const waiver = waived.get(mutant);
    const place = `${shown}:${String(mutant.line)}`;
    if (waiver === undefined) {
      if (survived[index] === true) lines.push(...problemLines(place, problem(0, killedMutantRule)), `  change: ${changeOf(mutant)}`);
    } else if (survived[index] === true) notes.push(`${waiversPath}:${String(waiver.line)} waives a change to ${place}`, `  change: ${changeOf(mutant)}`, `  reason: ${waiver.reason}`);
    else lines.push(...unneeded(waiver));
  }
  return { lines, notes };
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
    if (broken !== undefined) return [...problemLines(path, problem(0, builtFilesLoadRule)), causeLine(broken.error)];
  }
  const sandbox = sandboxFor(folder);
  for (const [index, name] of used.entries()) {
    const broken = throws(() => domainIn(sandbox, folder, name));
    const path = implementations[index] ?? "";
    if (broken !== undefined) return [...problemLines(path, problem(0, existsSync(path) ? implementationReturnsRule : implementationPresentRule)), causeLine(broken.error)];
  }
  return [];
};

const runDomain = async (domain: ContractWithFeatures, callImplementation: boolean, base: string, budget: number, reported: Set<string>, notes: string[]): Promise<string[]> => {
  const folder = dirname(domain.contract);
  const implementation = join(folder, `${domain.model.contract.domain}.implementation.ts`);
  const gen = join(folder, `${domain.model.contract.domain}.generated.ts`);
  if (!existsSync(gen) || !existsSync(join(folder, "runtime.ts"))) return callImplementation ? problemLines(gen, problem(0, builtFilesPresentRule)) : [];
  const read = callImplementation ? readByGate(implementation) : { files: [], impure: [] };
  const impure = read.impure.flatMap((place) => problemLines(place, problem(0, pureImplementationRule)));
  let run: Run;
  try {
    run = runIn(folder);
    await moduleOf(run, domain.model.contract.domain);
  } catch {
    return [...impure, ...loadProblem(folder, domain)];
  }
  const outcome = await scenarioOutcome(run, domain, callImplementation);
  const { troubled } = outcome;
  if (!callImplementation) return outcome.lines;
  const lines = [...impure, ...outcome.lines];
  const found = await propertyLines(run, domain, troubled, budget);
  lines.push(...found.lines);
  for (const urn of found.failed) troubled.add(urn);
  for (const path of new Set([...run.unwritten].map((urn) => join(folder, `${partName(urn).domain}.implementation.ts`)))) {
    if (reported.has(path)) continue;
    reported.add(path);
    lines.push(...problemLines(path, problem(0, implementationPresentRule)));
  }
  const mutation = await mutationLines(domain, troubled, implementation, read.files, base);
  lines.push(...mutation.lines);
  notes.push(...mutation.notes);
  return lines;
};

export const scenarioRun = async (domains: ContractWithFeatures[], callImplementation: boolean, base = "HEAD", budget = INPUT_BUDGET): Promise<ScenarioRun> => {
  const reported = new Set<string>();
  const found = await Promise.all(
    domains.map(async (domain) => {
      const notes: string[] = [];
      return { lines: await runDomain(domain, callImplementation, base, budget, reported, notes), notes };
    }),
  );
  return { lines: found.flatMap(({ lines }) => lines), notes: found.flatMap(({ notes }) => notes) };
};

export const scenarioRunLines = async (...given: Parameters<typeof scenarioRun>): Promise<string[]> => (await scenarioRun(...given)).lines;
