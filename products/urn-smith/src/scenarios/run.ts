import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { type Document, parseDocument, visit } from "yaml";
import { lacksTimeZoneData, TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import { INPUT_BUDGET, within } from "../value-generator/budget.ts";
import { type Checker, filledType, modelOf as valueModelOf, plainOf, propertyInputsOf, type Scenarios, seeded } from "../value-generator/value-generator.ts";
import { builtFilesPresentRule, builtFilesLoadRule, enoughGeneratedInputsRule, inputsInTimeRule, implementationPresentRule, plainNumberRule, generatedInputsPassRule, pureImplementationRule, implementationReturnsRule, outputKeepsRulesRule, sameOutputRule, stepValueFitsTypeRule, passingScenarioRule, killedMutantRule, neededWaiverRule, wellFormedWaiverRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { conditionsOf, type DomainModel, type OperationModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { operationGaps } from "./coverage.ts";
import { problemLines } from "../contract/check-set.ts";
import { type ContractWithFeatures, partsOf } from "./folder.ts";
import { changedLines, changedSince } from "./changed.ts";
import { changeOf, type Mutant, mutantsOf } from "./mutate.ts";
import { differenceAt, gaveLines, pathText, shown, written } from "./difference.ts";
import { nearestTo, turnsOf } from "./nearest.ts";
import { readByGate } from "./purity.ts";
import { causeLine, problem, readFeature } from "./read.ts";
import { readWaivers, type Waiver, waives } from "./waivers.ts";
import { type GeneratedModule, refusedBy, type Sandbox, sandboxFor } from "./sandbox.ts";
import { cycleIn, NOT_WRITTEN, type Rule } from "../contracts/runtime.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

const same = (left: unknown, right: unknown): boolean => differenceAt(left, right) === undefined;

interface Run {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
  folder: string;
  domain: ContractWithFeatures;
  sandbox: Sandbox;
  unwritten: Set<string>;
}

const runIn = (folder: string, domain: ContractWithFeatures, overrides?: Map<string, string>): Run => {
  const sandbox = sandboxFor(folder, overrides);
  return { rt: sandbox.load(join(folder, "runtime.ts")) as unknown as typeof Runtime, modules: new Map(), folder, domain, sandbox, unwritten: new Set() };
};

type YamlRead = { ok: true; value: unknown } | { ok: false; rule: Rule; cause: string };

const misfit = (cause: string): YamlRead => ({ ok: false, rule: stepValueFitsTypeRule, cause });

const plainJs = (document: Document): YamlRead => {
  try {
    return { ok: true, value: document.toJS() as unknown };
  } catch (error) {
    return misfit(messageOf(error));
  }
};

const yamlOf = (run: Run, text: string): YamlRead => {
  const document = parseDocument(text);
  const [unreadable] = document.errors;
  if (unreadable !== undefined) return misfit(unreadable.message.split("\n")[0]!.replace(/:$/u, ""));
  let inexact: string | undefined;
  let endless: string | undefined;
  visit(document, {
    Alias(_key, node, path) {
      const target = node.resolve(document);
      if (target !== undefined && path.includes(target)) endless ??= node.source;
    },
    Scalar(_key, node) {
      if (typeof node.value !== "number") return;
      const exact = run.rt.Decimal.read(node.source ?? "");
      if (exact === undefined) inexact ??= node.source;
      else node.value = exact;
    },
  });
  if (inexact !== undefined) return { ok: false, rule: plainNumberRule, cause: `${inexact} is not a plain number` };
  return endless === undefined ? plainJs(document) : misfit(`The alias *${endless} is inside the value that it names`);
};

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

class OutputChanged extends Error {}

type Answer = { value: unknown } | { error: unknown };

const answerOf = (call: () => unknown): Answer => {
  try {
    return { value: call() };
  } catch (error) {
    return { error };
  }
};

const messageOf = (error: unknown): string => String((error as { message?: unknown } | null | undefined)?.message ?? error);

const sameAnswer = (first: Answer, second: Answer): boolean => {
  if ("error" in first) return "error" in second && messageOf(first.error) === messageOf(second.error);
  return "value" in second && same(first.value, second.value);
};

const callOf = (run: Run, domain: string, name: string) => (input: unknown): unknown => {
  const call = domainIn(run.sandbox.fresh(), run.folder, domain)[camel(name)] as (input: unknown) => unknown;
  const entered = run.sandbox.enter(input);
  const first = answerOf(() => call(entered));
  if (!sameAnswer(first, answerOf(() => call(entered)))) throw new OutputChanged();
  if ("error" in first) throw first.error;
  return first.value;
};

const loadedSchema = (run: Run, type: TypeModel): Schema | undefined => {
  if ("kind" in type) return run.rt[type.kind]();
  if (!("ref" in type)) return undefined;
  const { contract, domain, name } = partName(type.ref);
  const parameters = Object.keys(modelOf(run.domain, contract)?.definitions[name]?.typeParameters ?? {});
  const module = run.modules.get(domain);
  if (parameters.length === 0) return module?.[`${pascal(name)}Schema`] as Schema | undefined;
  const known = parameters.flatMap((parameter) => (type.arguments[parameter] === undefined ? [] : (loadedSchema(run, type.arguments[parameter]) ?? [])));
  return known.length === parameters.length ? (module?.[`${camel(name)}Schema`] as (...schemas: Schema[]) => Schema)(...known) : undefined;
};

const schemaOf = async (run: Run, type: TypeModel): Promise<Schema | undefined> => {
  for (const ref of refsOf(type)) await moduleOf(run, partName(ref).domain);
  return loadedSchema(run, type);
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

interface Refused {
  ok: false;
  issues: Pick<Runtime.RuleIssue, "rule" | "path" | "message">[];
  unwritten?: boolean;
}

type Checked = { ok: true; value: unknown } | Refused;

const checked = async (run: Run, type: TypeModel, value: unknown): Promise<Checked> => {
  const schema = await schemaOf(run, type);
  const cycle = schema === undefined ? cycleIn(value) : undefined;
  if (cycle !== undefined) return { ok: false, issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: cycle, message: "Must not contain itself" }] };
  if (schema === undefined) return { ok: true, value: run.sandbox.enter(decimals(run, value)) };
  const parsed = run.rt.parse(schema, run.sandbox.enter(value));
  noteUnwritten(run, parsed.warnings);
  return parsed.ok ? { ok: true, value: parsed.value } : { ok: false, issues: parsed.issues, unwritten: noteUnwritten(run, parsed.issues) };
};

const causeOf = (issues: Refused["issues"]): string => issues.slice(0, 1).map(({ path, message }) => `${path.length === 0 ? "" : `${pathText(path)}: `}${message}`).join("");

const notRefusedBy = (rule: string, issues: Refused["issues"]): string => {
  const [first] = issues;
  return first === undefined ? `${rule} does not refuse it` : `${first.rule} refuses it, and not ${rule}`;
};

const checkFix = (domain: ContractWithFeatures, operation: OperationModel, issues: Refused["issues"]): string | undefined => {
  const broken = [domain.model, ...domain.byUrn.values()].flatMap(({ rules }) => Object.values(rules)).find((rule) => rule.check === operation.urn && issues.some((issue) => issue.rule === rule.urn));
  const value = "ref" in operation.input ? partName(operation.input.ref) : undefined;
  const type = value === undefined ? undefined : modelOf(domain, value.contract)?.definitions[value.name]?.properties?.["value"]?.type;
  return broken === undefined || type === undefined || !("ref" in type) ? undefined : `Write the steps When I check a "${type.ref}" with: and Then the value is refused by "${broken.urn}", because the check never gets a value that breaks its rule`;
};

const refusedIn = (error: Runtime.Failure): boolean => {
  const { domain, name } = partName(error.operation);
  return refusedBy(error, domain, camel(name));
};

const failedAs = (run: Run, error: unknown, operation: string): boolean =>
  error instanceof run.rt.Failure && error.issues.length === 0 && error.reason !== NOT_WRITTEN && (error.operation === operation || refusedIn(error));

const brokenBy = (run: Run, error: unknown): Rule => {
  if (error instanceof OutputChanged) return sameOutputRule;
  return error instanceof run.rt.Failure && error.issues.length > 0 ? outputKeepsRulesRule : implementationReturnsRule;
};

const refusalsOf = (run: Run, error: unknown): Runtime.RuleIssue[] => (error instanceof run.rt.Failure ? error.issues : []);

const modelOf = (domain: ContractWithFeatures, contract: string): DomainModel | undefined => domain.byUrn.get(contract) ?? (domain.model.contract.urn === contract ? domain.model : undefined);

const operationOf = (domain: ContractWithFeatures, urn: string): OperationModel | undefined => {
  const { contract, name } = partName(urn);
  return modelOf(domain, contract)?.operations[name];
};

const refsOf = (type: TypeModel | undefined): string[] => (type === undefined ? [] : [...JSON.stringify(type).matchAll(/"ref":"([^"]*)"/gu)].map((found) => found[1] ?? ""));

const checksOf = (domain: ContractWithFeatures, definition: string): Set<string> => {
  const checks = new Set<string>();
  const seen = new Set<string>();
  const visit = (urn: string): void => {
    if (seen.has(urn)) return;
    seen.add(urn);
    const { contract, name } = partName(urn);
    const found = modelOf(domain, contract)?.definitions[name];
    if (found === undefined) return;
    for (const use of found.rules) {
      const rule = partName(use.rule);
      const check = modelOf(domain, rule.contract)?.rules[rule.name]?.check;
      if (check !== undefined) checks.add(check);
    }
    const types = [found.narrows, found.items, found.keys, found.values, ...Object.values(found.properties ?? {}).map((property) => property.type), ...Object.values(found.variants ?? {}).map((variant) => variant.type)];
    for (const type of types) for (const ref of refsOf(type)) visit(ref);
  };
  visit(definition);
  return checks;
};

const PROPERTY_INPUTS = 100;
const ENOUGH_INPUTS = 20;

const scenariosOf = (run: Run, domain: ContractWithFeatures): Map<string, Scenarios> => {
  const found = new Map<string, Scenarios>(Object.values(domain.model.operations).map(({ urn }) => [urn, { inputs: [], values: [] }]));
  const values: ValueModel[] = [];
  for (const { when } of domain.features.flatMap(({ read }) => read.feature?.scenarios ?? [])) {
    const read = yamlOf(run, (when.kind === "run" ? when.input : when.value) ?? "");
    const value = read.ok && cycleIn(read.value) === undefined ? valueModelOf(read.value) : undefined;
    if (value === undefined) continue;
    values.push(value);
    if (when.kind === "run") found.get(when.operation)?.inputs.push(value);
  }
  for (const scenarios of found.values()) scenarios.values = values;
  return found;
};

const syncChecker = (run: Run): Checker => (type, value) => {
  const schema = loadedSchema(run, type);
  if (schema === undefined) return undefined;
  const parsed = run.rt.parse(schema, run.sandbox.enter(plainOf(value, (decimal) => run.rt.Decimal.of(decimal))));
  if (parsed.ok) return [];
  noteUnwritten(run, parsed.issues);
  return parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

const propertyLines = async (run: Run, domain: ContractWithFeatures, troubled: Set<string>, budget: number): Promise<{ lines: string[]; warnings: string[]; failed: string[] }> => {
  const { model } = domain;
  for (const used of [model, ...Object.keys(model.uses).flatMap((urn) => domain.byUrn.get(urn) ?? [])]) await moduleOf(run, used.contract.domain).catch(() => undefined);
  const module = await moduleOf(run, model.contract.domain);
  const lines: string[] = [];
  const warnings: string[] = [];
  const failed: string[] = [];
  const scenarios = scenariosOf(run, domain);
  for (const [name, operation] of Object.entries(model.operations)) {
    if (troubled.has(operation.urn)) continue;
    const call = callOf(run, model.contract.domain, name);
    const pick = module[`${camel(name)}OutputName`];
    const random = seeded(`${model.contract.urn}@${model.contract.version}#${name}`);
    const filled = (type: TypeModel): TypeModel => filledType(type, operation.typeParameters);
    const given = scenarios.get(operation.urn);
    await schemaOf(run, filled(operation.input));
    const generated = within(budget, () => propertyInputsOf(domain.byUrn, filled(operation.input), syncChecker(run), random, PROPERTY_INPUTS, given));
    if (generated === undefined) {
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, problem(0, inputsInTimeRule)));
      continue;
    }
    const { inputs, refused, own } = generated.made;
    let called = 0;
    for (const input of inputs) {
      const given = await checked(run, filled(operation.input), plainOf(input, (decimal) => run.rt.Decimal.of(decimal)));
      if (!given.ok) continue;
      if (typeof pick === "function") {
        try {
          (pick as (value: unknown) => unknown)(given.value);
        } catch (error) {
          if (conditionsOf(operation).length === 0 || (error instanceof run.rt.Failure && error.operation === operation.urn)) continue;
        }
      }
      called += 1;
      let passed: boolean;
      let broken: Rule = generatedInputsPassRule;
      try {
        const result = call(given.value);
        const [only] = operation.outputs;
        const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
        const declared = operation.outputs.find((output) => output.name === actual.output);
        passed = declared !== undefined && (declared.value === undefined || (await checked(run, filled(declared.value), actual.value)).ok);
      } catch (error) {
        if (isUnwritten(run, error)) {
          failed.push(operation.urn);
          break;
        }
        passed = failedAs(run, error, operation.urn);
        if (error instanceof OutputChanged) broken = sameOutputRule;
      }
      if (passed) continue;
      failed.push(operation.urn);
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, problem(0, broken)), `  input: ${written(plainOf(input, (decimal) => run.rt.Decimal.of(decimal)))}`);
      break;
    }
    if (!failed.includes(operation.urn) && own + called < ENOUGH_INPUTS && refused + inputs.length - called >= ENOUGH_INPUTS) {
      warnings.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, enoughGeneratedInputsRule), severity: "warning" }), `  inputs: ${String(own + called)}`);
    }
  }
  return { lines, warnings, failed };
};

interface Outcome {
  lines: string[];
  troubled: Set<string>;
}

const scenarioOutcome = async (run: Run, domain: ContractWithFeatures, callImplementation: boolean, scope?: Set<string>, firstOnly = false): Promise<Outcome> => {
  const lines: string[] = [];
  const troubled = new Set<string>();
  let current: string | undefined;
  const report = (place: string, rule: Rule, details: string[], fix?: string): void => {
    lines.push(...problemLines(place, { ...problem(0, rule), ...(fix === undefined ? {} : { fix }) }), ...details);
    if (current !== undefined) troubled.add(current);
  };
  const reportThrown = (place: string, error: unknown): void => {
    const rule = brokenBy(run, error);
    const [refusal] = refusalsOf(run, error);
    report(place, rule, rule === sameOutputRule ? [] : [causeLine(refusal === undefined ? error : causeOf([refusal]))]);
  };
  const reportUnread = (place: string, { rule, cause }: { rule: Rule; cause: string }): void => report(place, rule, [causeLine(cause)]);
  const reportMisfit = (place: string, cause: string, fix?: string): void => report(place, stepValueFitsTypeRule, [causeLine(cause)], fix);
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
          reportUnread(at(when.line), value);
          continue;
        }
        const result = await checked(run, { ref: when.definition, arguments: {} }, value.value);
        if (waits(result)) continue;
        const refused = result.ok ? [] : result.issues;
        if (then.kind === "value-refused" && !refused.some(({ rule }) => rule === then.rule)) reportMisfit(at(then.line), notRefusedBy(then.rule, refused));
        continue;
      }
      const operation = operationOf(domain, when.operation);
      if (operation === undefined) continue;
      const input = yamlOf(run, when.input ?? "");
      if (!input.ok) {
        reportUnread(at(when.line), input);
        continue;
      }
      const given = await checked(run, operation.input, input.value);
      if (waits(given)) continue;
      if (!given.ok) {
        if (then.kind !== "input-refused") reportMisfit(at(when.line), causeOf(given.issues), checkFix(domain, operation, given.issues));
        else if (!given.issues.some(({ rule }) => rule === then.rule)) reportMisfit(at(then.line), notRefusedBy(then.rule, given.issues));
        continue;
      }
      if (then.kind === "input-refused") {
        if (!callImplementation) continue;
        const { domain: owner, name } = partName(when.operation);
        const call = callOf(run, owner, name);
        try {
          call(given.value);
          reportMisfit(at(then.line), notRefusedBy(then.rule, []));
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else if (error instanceof OutputChanged) report(at(scenario.line), sameOutputRule, []);
          else if (!refusalsOf(run, error).some(({ rule }) => rule === then.rule)) reportMisfit(at(then.line), notRefusedBy(then.rule, refusalsOf(run, error)));
        }
        continue;
      }
      if (then.kind === "fails") {
        if (!callImplementation) continue;
        const { domain: owner, name } = partName(when.operation);
        const call = callOf(run, owner, name);
        try {
          const result = call(given.value);
          const gave = answerOf(() => shown(result));
          report(at(scenario.line), passingScenarioRule, "value" in gave ? [`  gave: ${String(gave.value)}`] : []);
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else if (!failedAs(run, error, when.operation)) reportThrown(at(scenario.line), error);
          else if (then.reason !== undefined && then.reason !== (error as Runtime.Failure).reason) report(at(scenario.line), passingScenarioRule, [`  gave: the reason ${shown((error as Runtime.Failure).reason)}`]);
        }
        continue;
      }
      if (then.kind !== "output" && then.kind !== "no-value-output") continue;
      const declared = operation.outputs.find((output) => output.name === then.output);
      if (declared === undefined) {
        reportMisfit(at(then.line), `The operation has no output ${then.output}`);
        continue;
      }
      const expectedText = yamlOf(run, then.kind === "output" ? (then.expected ?? "") : "");
      if (!expectedText.ok) {
        reportUnread(at(then.line), expectedText);
        continue;
      }
      const expected: Checked = declared.value === undefined ? { ok: true, value: undefined } : await checked(run, declared.value, expectedText.value);
      if (waits(expected)) continue;
      if (!expected.ok) {
        reportMisfit(at(then.line), causeOf(expected.issues));
        continue;
      }
      const { domain: owner, name } = partName(when.operation);
      const pick = (await moduleOf(run, owner))[`${camel(name)}OutputName`];
      const fixed = conditionsOf(operation).length === 0;
      if (!fixed && !callImplementation) continue;
      if (typeof pick === "function") {
        let picked: unknown;
        try {
          picked = (pick as (input: unknown) => unknown)(given.value);
        } catch (error) {
          if (isUnwritten(run, error)) troubled.add(when.operation);
          else if (fixed || (error instanceof run.rt.Failure && error.operation === operation.urn)) reportMisfit(at(when.line), refusalsOf(run, error).length > 0 ? causeOf(refusalsOf(run, error)) : messageOf(error));
          else reportThrown(at(scenario.line), error);
          continue;
        }
        if (picked !== then.output) {
          report(at(scenario.line), passingScenarioRule, [`  gave: the output ${String(picked)}`]);
          continue;
        }
      }
      const call = callOf(run, owner, name);
      if (!callImplementation) continue;
      let result: unknown;
      try {
        result = call(given.value);
      } catch (error) {
        if (isUnwritten(run, error)) troubled.add(when.operation);
        else reportThrown(at(scenario.line), error);
        continue;
      }
      const [only] = operation.outputs;
      const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
      if (actual.output !== then.output) {
        report(at(scenario.line), passingScenarioRule, [`  gave: the output ${String(actual.output)}`]);
        continue;
      }
      if (declared.value === undefined) continue;
      const gave = await checked(run, declared.value, actual.value);
      if (waits(gave)) continue;
      if (!gave.ok) {
        report(at(scenario.line), outputKeepsRulesRule, [causeLine(causeOf(gave.issues))]);
        continue;
      }
      const difference = differenceAt(gave.value, expected.value);
      if (difference !== undefined) report(at(scenario.line), passingScenarioRule, gaveLines(gave.value, expected.value, difference));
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
  const run = runIn(folder, domain);
  await moduleOf(run, model.contract.domain);
  return async ({ turns, changed }) => {
    if (changed === undefined) {
      const outcome = await scenarioOutcome(run, domain, true, new Set(turns.flat()));
      return outcome.lines.length > 0 || run.unwritten.size > 0;
    }
    try {
      const mutated = runIn(folder, domain, new Map([[changed.path, changed.source]]));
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
  warnings: string[];
  notes: string[];
}

const mutationLines = async (domain: ContractWithFeatures, troubled: Set<string>, implementation: string, files: string[], base: string): Promise<Omit<ScenarioRun, "warnings">> => {
  const { model } = domain;
  const gaps = operationGaps(domain);
  const graded = new Map<string, string>();
  for (const [name, operation] of Object.entries(model.operations)) {
    if (!troubled.has(operation.urn) && !gaps.has(operation.urn)) graded.set(camel(name), operation.urn);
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

const runDomain = async (domain: ContractWithFeatures, callImplementation: boolean, base: string, budget: number, reported: Set<string>, warnings: string[], notes: string[]): Promise<string[]> => {
  const folder = dirname(domain.contract);
  const implementation = join(folder, `${domain.model.contract.domain}.implementation.ts`);
  const gen = join(folder, `${domain.model.contract.domain}.generated.ts`);
  if (!existsSync(gen) || !existsSync(join(folder, "runtime.ts"))) return callImplementation ? problemLines(gen, problem(0, builtFilesPresentRule)) : [];
  if (callImplementation && lacksTimeZoneData(folder, domain.model.contract.domain)) return problemLines(join(folder, TIME_ZONE_FILE), problem(0, builtFilesPresentRule));
  const read = callImplementation ? readByGate(implementation) : { files: [], impure: [] };
  const impure = read.impure.flatMap(({ place, found }) => [...problemLines(place, problem(0, pureImplementationRule)), causeLine(found)]);
  let run: Run;
  try {
    run = runIn(folder, domain);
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
  warnings.push(...found.warnings);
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
      const warnings: string[] = [];
      const notes: string[] = [];
      return { lines: await runDomain(domain, callImplementation, base, budget, reported, warnings, notes), warnings, notes };
    }),
  );
  return { lines: found.flatMap(({ lines }) => lines), warnings: found.flatMap(({ warnings }) => warnings), notes: found.flatMap(({ notes }) => notes) };
};

export const scenarioRunLines = async (...given: Parameters<typeof scenarioRun>): Promise<string[]> => (await scenarioRun(...given)).lines;
