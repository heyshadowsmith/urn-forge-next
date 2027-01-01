import { basename } from "node:path";
import { type Document, parseDocument, visit } from "yaml";
import { slowTold } from "./slow.ts";
import type { Told } from "./told.ts";
import { problemLines } from "../contract/problem-lines.ts";
import { type Answer, type Difference, finishedDifference, refusedByOwnRules } from "./finished-app.ts";
import { cycleIn, NOT_WRITTEN, type Rule } from "../contracts/runtime.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { enoughGeneratedInputsRule, generatedInputsPassRule, implementationReturnsRule, inputsInTimeRule, listedTransitionRule, outputKeepsRulesRule, passingScenarioRule, plainNumberRule, sameOutputRule, stepValueFitsTypeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import { conditionsOf, type DefinitionModel, type DomainModel, type OperationModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { pinnedModels, stateChangesOf } from "../model/state-changes.ts";
import { type TimeLimit, within } from "../value-generator/budget.ts";
import { type Checker, filledType, inputsOf, modelOf as valueModelOf, plainOf, propertyInputsOf, type Scenarios, seeded } from "../value-generator/value-generator.ts";
import type { Report } from "./blame.ts";
import { inputsWithNumbers } from "../value-generator/code-inputs.ts";
import { differenceAt, gaveLines, pathText, shown } from "./difference.ts";
import type { ContractWithFeatures } from "./domains.ts";
import { notPlainIn } from "./numbers.ts";
import { causeLine } from "./cause.ts";
import { problem } from "./read.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

const same = (left: unknown, right: unknown): boolean => differenceAt(left, right) === undefined;

export type GeneratedModule = Record<string, unknown>;

export interface Engine {
  runtime: typeof Runtime;
  load: (domain: string) => GeneratedModule;
  loadFresh: (domain: string) => GeneratedModule;
  enter: (value: unknown) => unknown;
  refusedBy: (error: object, domain: string, member: string) => boolean;
}

export interface Run {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
  domain: ContractWithFeatures;
  engine: Engine;
  unwritten: Set<string>;
  finished: boolean;
}

export const runOf = (engine: Engine, domain: ContractWithFeatures, finished = false): Run => ({ rt: engine.runtime, modules: new Map(), domain, engine, unwritten: new Set(), finished });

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
  const numbers: string[] = [];
  let endless: string | undefined;
  visit(document, {
    Alias(_key, node, path) {
      const target = node.resolve(document);
      if (target !== undefined && path.includes(target)) endless ??= node.source;
    },
    Scalar(_key, node) {
      if (typeof node.value !== "number") return;
      numbers.push(node.source ?? "");
      node.value = run.rt.Decimal.read(node.source ?? "");
    },
  });
  const notPlain = notPlainIn(numbers);
  if (notPlain !== undefined) return { ok: false, rule: plainNumberRule, cause: notPlain };
  return endless === undefined ? plainJs(document) : misfit(`The alias *${endless} is inside the value that it names`);
};

export const moduleOf = async (run: Run, domain: string): Promise<GeneratedModule> => {
  const known = run.modules.get(domain);
  if (known !== undefined) return known;
  const loaded = run.engine.load(domain);
  run.modules.set(domain, loaded);
  return loaded;
};

class OutputChanged extends Error {
  readonly difference: Difference;

  constructor(rule: string, difference: Difference) {
    super(rule);
    this.difference = difference;
  }
}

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

const finishedCall = (run: Run, operation: OperationModel, type: TypeModel, call: (input: unknown) => unknown, input: unknown, answer: Answer): Difference | undefined => {
  if (!run.finished || ("error" in answer && isUnwritten(run, answer.error))) return undefined;
  const accepts = (value: unknown): boolean => {
    const schema = loadedSchema(run, type);
    return schema !== undefined && run.rt.parse(schema, value).ok;
  };
  return finishedDifference({ rt: run.rt, models: modelsOf(run), enter: run.engine.enter, accepts }, operation, type, call, input, answer);
};

const callOf = (run: Run, operation: OperationModel, type = operation.input) => (input: unknown): unknown => {
  const { domain, name } = partName(operation.urn);
  const call = run.engine.loadFresh(domain)[camel(name)] as (input: unknown) => unknown;
  const entered = run.engine.enter(input);
  const first = answerOf(() => call(entered));
  const difference = sameAnswer(first, answerOf(() => call(entered))) ? finishedCall(run, operation, type, call, input, first) : { told: {}, details: [] };
  if (difference !== undefined) throw new OutputChanged(sameOutputRule.urn, difference);
  if ("error" in first) throw first.error;
  return first.value;
};

const modelsOf = ({ domain }: Run): Map<string, DomainModel> => new Map([[domain.model.contract.urn, domain.model], ...domain.byUrn]);

const refusedDifference = (run: Run, operation: OperationModel, type: TypeModel, input: unknown): OutputChanged | undefined => {
  const answer = answerOf(() => callOf(run, operation, type)(input));
  return "error" in answer && answer.error instanceof OutputChanged ? answer.error : undefined;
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
  issues: (Pick<Runtime.RuleIssue, "rule" | "path" | "message"> & { unwritten?: string | undefined })[];
  unwritten?: boolean;
}

type Checked = { ok: true; value: unknown } | Refused;

const checked = async (run: Run, type: TypeModel, value: unknown): Promise<Checked> => {
  const schema = await schemaOf(run, type);
  const cycle = schema === undefined ? cycleIn(value) : undefined;
  if (cycle !== undefined) return { ok: false, issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: cycle, message: "Must not contain itself" }] };
  if (schema === undefined) return { ok: true, value: run.engine.enter(decimals(run, value)) };
  const parsed = run.rt.parse(schema, run.engine.enter(value));
  noteUnwritten(run, parsed.warnings);
  return parsed.ok ? { ok: true, value: parsed.value } : { ok: false, issues: parsed.issues, unwritten: noteUnwritten(run, parsed.issues) };
};

const causeOf = (issues: Refused["issues"]): string => issues.slice(0, 1).map(({ path, message }) => `${path.length === 0 ? "" : `${pathText(path)}: `}${message}`).join("");

const decidedBy = (operation: OperationModel): string[] => {
  const guards = conditionsOf(operation).map((guard) => camel(partName(guard).name));
  return guards.length === 0 ? [] : [`  decided by: ${guards.join(" or ")} in the implementation`];
};

const notRefusedBy = (rule: string, issues: Refused["issues"]): string => {
  const [first] = issues;
  return first === undefined ? `${rule} does not refuse it` : `${first.rule} refuses it, and not ${rule}`;
};

const checkTold = (domain: ContractWithFeatures, operation: OperationModel, issues: Refused["issues"]): Told => {
  const broken = [domain.model, ...domain.byUrn.values()].flatMap(({ rules }) => Object.values(rules)).find((rule) => rule.check === operation.urn && issues.some((issue) => issue.rule === rule.urn));
  return broken === undefined ? {} : { message: `Must be a value that keeps ${broken.urn}, because the check of a rule never gets a value that breaks the rule` };
};

const refusedIn = (run: Run, error: Runtime.Failure): boolean => {
  const { domain, name } = partName(error.operation);
  return run.engine.refusedBy(error, domain, camel(name));
};

const failedAs = (run: Run, error: unknown, operation: string): boolean =>
  error instanceof run.rt.Failure && error.issues.length === 0 && error.reason !== NOT_WRITTEN && (error.operation === operation || refusedIn(run, error));

const transitionIn = (run: Run, error: unknown): Pick<Runtime.RuleIssue, "message"> | undefined => refusalsOf(run, error).find(({ rule }) => rule === listedTransitionRule.urn);

const brokenBy = (run: Run, error: unknown): Rule => {
  if (transitionIn(run, error) !== undefined) return listedTransitionRule;
  return error instanceof run.rt.Failure && error.issues.length > 0 ? outputKeepsRulesRule : implementationReturnsRule;
};

const refusalsOf = (run: Run, error: unknown): Runtime.RuleIssue[] => (error instanceof run.rt.Failure ? error.issues : []);

const modelOf = (domain: ContractWithFeatures, contract: string): DomainModel | undefined => domain.byUrn.get(contract) ?? (domain.model.contract.urn === contract ? domain.model : undefined);

const operationOf = (domain: ContractWithFeatures, urn: string): OperationModel | undefined => {
  const { contract, name } = partName(urn);
  return modelOf(domain, contract)?.operations[name];
};

const refsOf = (type: TypeModel | undefined): string[] => (type === undefined ? [] : [...JSON.stringify(type).matchAll(/"ref":"([^"]*)"/gu)].map((found) => found[1] ?? ""));

const checkOf = (domain: ContractWithFeatures, rule: string): string | undefined => modelOf(domain, partName(rule).contract)?.rules[partName(rule).name]?.check;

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

type ScenarioRead = NonNullable<ContractWithFeatures["features"][number]["read"]["feature"]>["scenarios"][number];

const isOwnCheck = (check: string): boolean => check !== "none" && partName(check).domain !== "core";

const checksByRule = (domain: ContractWithFeatures): Map<string, string> => new Map([domain.model, ...domain.byUrn.values()].flatMap(({ rules }) => Object.values(rules).flatMap(({ urn, check }): [string, string][] => (isOwnCheck(check) ? [[urn, camel(partName(check).name)]] : []))));

const thrownTold = (run: Run, domain: ContractWithFeatures, error: unknown): Told => {
  if (typeof error !== "object" || error === null) return {};
  const thrower = [domain.model, ...domain.byUrn.values()]
    .flatMap(({ rules }) => Object.values(rules).filter(({ check }) => isOwnCheck(check)).map(({ check }) => partName(check)))
    .find((check) => run.engine.refusedBy(error, check.domain, camel(check.name)));
  return thrower === undefined ? {} : { found: `${camel(thrower.name)} throws an error` };
};

const PROPERTY_INPUTS = 100;
const ENOUGH_INPUTS = 20;
const CORE_RULES = "urn:urn-smith:core:rule:";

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

const EACH_STATE = 5;

const withState = (value: ValueModel, path: string[], state: string): ValueModel | undefined => {
  const [name, ...rest] = path;
  if (name === undefined) return { string: state };
  const held = "map" in value ? value.map[name] : undefined;
  const changed = held === undefined ? undefined : withState(held, rest, state);
  return changed === undefined || !("map" in value) ? undefined : { map: { ...value.map, [name]: changed } };
};

const statesTried = ({ model, byUrn }: ContractWithFeatures, operation: OperationModel, input: TypeModel, checker: Checker, given: ValueModel[]): ValueModel[] =>
  operation.outputs
    .flatMap(({ value }) => stateChangesOf(byUrn, model, operation, value))
    .flatMap(({ lifecycle, before }) => {
      if (before.from === "nothing" || before.from === "among") return [];
      const path = [...(before.from === "property" ? [before.name] : []), lifecycle.stateProperty];
      return lifecycle.states.flatMap((state) => [...given.flatMap((each) => withState(each, path, state) ?? []), ...inputsOf(pinnedModels(byUrn, lifecycle, state), input, checker).filter((each) => checker(input, each)?.length === 0).slice(0, EACH_STATE)]);
    });

const alwaysHolds = (domain: ContractWithFeatures, operation: OperationModel): boolean => {
  const checksRule = Object.values(domain.model.rules).find(({ check }) => check === operation.urn);
  if (checksRule === undefined || !("ref" in operation.input)) return false;
  const definitionOf = (type: TypeModel | undefined): DefinitionModel | undefined => (type === undefined || !("ref" in type) ? undefined : modelOf(domain, partName(type.ref).contract)?.definitions[partName(type.ref).name]);
  const keeps = (definition: DefinitionModel | undefined): boolean => definition !== undefined && (definition.rules.some(({ rule }) => rule === checksRule.urn) || keeps(definitionOf(definition.narrows)));
  return keeps(definitionOf(definitionOf(operation.input)?.properties?.["value"]?.type));
};

const parsedOrNoted = (run: Run, schema: Parameters<typeof Runtime.parse>[0], value: unknown, note: (error: unknown) => void): ReturnType<typeof Runtime.parse> => {
  try {
    return run.rt.parse(schema, value);
  } catch (error) {
    note(error);
    throw error;
  }
};

interface Thrown {
  error: unknown;
  value: unknown;
}

const syncChecker = (run: Run, thrown: Thrown[]): Checker => (type, value) => {
  const schema = loadedSchema(run, type);
  if (schema === undefined) return undefined;
  const plain = plainOf(value, (decimal) => run.rt.Decimal.of(decimal));
  const parsed = parsedOrNoted(run, schema, run.engine.enter(plain), (error) => thrown.push({ error, value: plain }));
  if (parsed.ok) return [];
  noteUnwritten(run, parsed.issues);
  return parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

const countedChecker =
  (checker: Checker, refusals: Map<string, number>): Checker =>
  (type, value) => {
    const issues = checker(type, value);
    for (const { rule } of issues ?? []) if (!rule.startsWith(CORE_RULES)) refusals.set(rule, (refusals.get(rule) ?? 0) + 1);
    return issues;
  };

const REFUSED_TRIED = 3;

const keptRefusals = (run: Run, checker: Checker, input: TypeModel, keep: Map<string, ValueModel[]>): Checker => {
  const whole = JSON.stringify(input);
  return (type, value) => {
    const issues = checker(type, value);
    const [first] = issues ?? [];
    if (!run.finished || first === undefined || JSON.stringify(type) !== whole) return issues;
    const place = JSON.stringify([first.rule, first.path.filter((step) => typeof step === "string")]);
    const known = keep.get(place) ?? [];
    if (known.length < REFUSED_TRIED && refusedByOwnRules({ models: modelsOf(run) }, type, issues ?? [])) keep.set(place, [...known, value]);
    return issues;
  };
};

const mostRefusing = (refusals: Map<string, number>): string | undefined => [...refusals].toSorted(([, one], [, other]) => other - one)[0]?.[0];

export const propertyLines = async (run: Run, domain: ContractWithFeatures, startLimit: () => TimeLimit): Promise<{ lines: string[]; warnings: string[] }> => {
  const { model } = domain;
  for (const used of [model, ...Object.keys(model.uses).flatMap((urn) => domain.byUrn.get(urn) ?? [])]) await moduleOf(run, used.contract.domain).catch(() => undefined);
  const module = await moduleOf(run, model.contract.domain);
  const lines: string[] = [];
  const warnings: string[] = [];
  const failed: string[] = [];
  const during: { input?: () => string } = {};
  const duringLines = (): string[] => (during.input === undefined ? [] : [during.input()]);
  const scenarios = scenariosOf(run, domain);
  const runInputs = async (name: string, operation: OperationModel): Promise<void> => {
    const call = callOf(run, operation, filledType(operation.input, operation.typeParameters));
    const pick = module[`${camel(name)}OutputName`];
    const random = seeded(`${model.contract.urn}@${model.contract.version}#${name}`);
    const filled = (type: TypeModel): TypeModel => filledType(type, operation.typeParameters);
    const given = scenarios.get(operation.urn);
    const type = filled(operation.input);
    await schemaOf(run, type);
    const thrown: Thrown[] = [];
    const refusals = new Map<string, number>();
    const refusedInputs = new Map<string, ValueModel[]>();
    const checker = countedChecker(keptRefusals(run, syncChecker(run, thrown), type, refusedInputs), refusals);
    const made: ValueModel[] = [];
    const generated = within(
      startLimit(),
      () => propertyInputsOf(domain.byUrn, type, checker, random, PROPERTY_INPUTS, given, statesTried(domain, operation, type, checker, given?.inputs ?? []), made),
      (slowest) => {
        failed.push(operation.urn);
        lines.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, inputsInTimeRule), ...slowTold(slowest) }));
      },
    );
    const broken = thrown.find(({ error }) => thrownTold(run, domain, error).found !== undefined);
    if (broken !== undefined) {
      during.input = () => `  input: ${shown(broken.value)}`;
      throw broken.error;
    }
    const { inputs, refused, own, every } = generated?.made ?? { inputs: made, refused: 0, own: 0, every: false };
    let called = 0;
    const late = startLimit();
    for (const input of inputs) {
      const shownInput = (): string => `  input: ${shown(plainOf(input, (decimal) => run.rt.Decimal.of(decimal)))}`;
      during.input = shownInput;
      const given = await checked(run, type, plainOf(input, (decimal) => run.rt.Decimal.of(decimal)));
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
      let told: Told = {};
      let cause: unknown;
      let details: string[] | undefined;
      try {
        const result = call(given.value);
        const [only] = operation.outputs;
        const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
        const declared = operation.outputs.find((output) => output.name === actual.output);
        const output: Checked = declared?.value === undefined ? { ok: true, value: undefined } : await checked(run, filled(declared.value), actual.value);
        passed = declared !== undefined && output.ok;
        if (!output.ok) cause = causeOf(output.issues);
      } catch (error) {
        if (isUnwritten(run, error)) {
          failed.push(operation.urn);
          break;
        }
        passed = failedAs(run, error, operation.urn);
        const [refusal] = refusalsOf(run, error);
        cause = refusal === undefined ? error : causeOf([refusal]);
        if (refusal === undefined) told = { message: "Must give an output for each generated input, and not throw" };
        if (error instanceof OutputChanged) [broken, told, cause, details] = [sameOutputRule, error.difference.told, undefined, error.difference.details];
        const transition = transitionIn(run, error);
        if (transition !== undefined) [broken, told, cause] = [listedTransitionRule, { message: transition.message }, undefined];
      }
      if (passed && late()) {
        if (generated === undefined) break;
        failed.push(operation.urn);
        const message = "Must answer its generated inputs within the time budget";
        lines.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, inputsInTimeRule), message }), `  inputs: ${String(called)} of ${String(inputs.length)}`, shownInput());
        break;
      }
      if (passed) continue;
      failed.push(operation.urn);
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, broken), ...told }), ...(cause === undefined ? [] : [causeLine(cause)]), ...(details?.length ? details : [shownInput()]));
      break;
    }
    for (const value of failed.includes(operation.urn) ? [] : [...refusedInputs.values()].flat()) {
      const changed = refusedDifference(run, operation, type, plainOf(value, (decimal) => run.rt.Decimal.of(decimal)));
      if (changed === undefined) continue;
      failed.push(operation.urn);
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, sameOutputRule), ...changed.difference.told }), ...changed.difference.details);
      break;
    }
    const ran = own + called;
    const isWhole = (every && ran > 0) || alwaysHolds(domain, operation);
    if (!failed.includes(operation.urn) && !isWhole && ran < ENOUGH_INPUTS && refused + inputs.length - called >= ENOUGH_INPUTS) {
      const refuser = mostRefusing(refusals);
      warnings.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, enoughGeneratedInputsRule), severity: "warning" }), `  inputs: ${String(ran)}`, ...(refuser === undefined ? [] : [`  refused by: ${refuser}`]));
    }
  };
  for (const [name, operation] of Object.entries(model.operations)) {
    delete during.input;
    try {
      await runInputs(name, operation);
    } catch (error) {
      failed.push(operation.urn);
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, { ...problem(0, implementationReturnsRule), ...thrownTold(run, domain, error) }), ...duringLines(), causeLine(error));
    }
  }
  return { lines, warnings };
};

export interface Probe {
  name: string;
  input: ValueModel;
  shown: string;
  answer: Answer;
}

const PROBES = 200;
const MOST_NUMBERED = 400;

export interface Probes {
  probes: Probe[];
  every: boolean;
}

const answerTo = async (run: Run, domain: ContractWithFeatures, name: string, input: ValueModel): Promise<Answer | undefined> => {
  const { input: type, typeParameters } = domain.model.operations[name]!;
  const module = await moduleOf(run, domain.model.contract.domain);
  const given = await checked(run, filledType(type, typeParameters), plainOf(input, (decimal) => run.rt.Decimal.of(decimal)));
  return given.ok ? answerOf(() => (module[camel(name)] as (input: unknown) => unknown)(given.value)) : undefined;
};

export const probesOf = async (run: Run, domain: ContractWithFeatures, name: string, startLimit: () => TimeLimit, numbers: readonly string[] = []): Promise<Probes> => {
  const operation = domain.model.operations[name]!;
  const type = filledType(operation.input, operation.typeParameters);
  await schemaOf(run, type);
  const checker = syncChecker(run, []);
  const given = scenariosOf(run, domain).get(operation.urn);
  const inputs: ValueModel[] = [];
  const own = given?.inputs ?? [];
  const first = [...inputsWithNumbers(own, numbers, MOST_NUMBERED), ...statesTried(domain, operation, type, checker, own)];
  const made = within(startLimit(), () => propertyInputsOf(domain.byUrn, type, checker, seeded(`${operation.urn}#probe`), PROBES, given, first, inputs));
  const probes: Probe[] = [];
  for (const input of inputs) {
    const answer = await answerTo(run, domain, name, input);
    if (answer !== undefined) probes.push({ name, input, shown: shown(plainOf(input, (decimal) => run.rt.Decimal.of(decimal))), answer });
  }
  return { probes: probes.toSorted((one, other) => one.shown.length - other.shown.length), every: made?.made.every === true };
};

export const toldApart = async (changed: Run, domain: ContractWithFeatures, probes: readonly Probe[]): Promise<Probe | undefined> => {
  for (const probe of probes) {
    const answer = await answerTo(changed, domain, probe.name, probe.input);
    if (answer !== undefined && !sameAnswer(probe.answer, answer)) return probe;
  }
  return undefined;
};

export interface Outcome {
  lines: string[];
  reports: Report[];
  troubled: Set<string>;
  refused: Set<string>;
}

export interface Judged {
  callImplementation: boolean;
  scope?: Set<string>;
  firstOnly?: boolean;
  skipped?: ReadonlySet<string>;
}

export const scenarioOutcome = async (run: Run, domain: ContractWithFeatures, { callImplementation, scope, firstOnly = false, skipped = new Set() }: Judged): Promise<Outcome> => {
  const lines: string[] = [];
  const reports: Report[] = [];
  const troubled = new Set<string>();
  const refused = new Set<string>();
  let current: { place: string; reached: string[] } | undefined;
  const trouble = (): void => {
    for (const operation of current?.reached ?? []) troubled.add(operation);
  };
  const report = (place: string, rule: Rule, details: string[], told: Told = {}, checks: string[] = []): void => {
    const own = [...problemLines(place, { ...problem(0, rule), ...told }), ...details];
    const runs = (current?.reached ?? []).map((operation) => camel(partName(operation).name));
    lines.push(...own);
    reports.push({ fails: rule === stepValueFitsTypeRule ? [] : runs, runs: [...runs, ...checks], lines: own });
    trouble();
    if (current !== undefined) refused.add(current.place);
  };
  const reportThrown = (place: string, error: unknown): void => {
    if (error instanceof OutputChanged) {
      report(place, sameOutputRule, error.difference.details, error.difference.told);
      return;
    }
    const rule = brokenBy(run, error);
    const transition = transitionIn(run, error);
    if (transition !== undefined) {
      report(place, rule, [], { message: transition.message });
      return;
    }
    const [refusal] = refusalsOf(run, error);
    report(place, rule, [causeLine(refusal === undefined ? error : causeOf([refusal]))], rule === implementationReturnsRule && refusal === undefined ? thrownTold(run, domain, error) : {});
  };
  const reportUnread = (place: string, { rule, cause }: { rule: Rule; cause: string }): void => report(place, rule, [causeLine(cause)]);
  const reportMisfit = (place: string, cause: string, rules: string[] = [], told: Told = {}): void => {
    const checks = rules.flatMap((rule) => checksByRule(domain).get(rule) ?? []);
    const [decider] = callImplementation ? checks : [];
    report(place, stepValueFitsTypeRule, [causeLine(cause), ...(decider === undefined ? [] : [`  decided by: ${decider} in the implementation`])], told, checks);
  };
  const waits = (found: { ok: boolean; unwritten?: boolean }): boolean => {
    if (found.unwritten === true && callImplementation) trouble();
    return found.unwritten === true;
  };
  const judge = async ({ when, then, line }: ScenarioRead, at: (line: Runtime.Decimal) => string): Promise<void> => {
    if (when.kind === "check") {
      const value = yamlOf(run, when.value ?? "");
      if (!value.ok) return reportUnread(at(when.line), value);
      const result = await checked(run, { ref: when.definition, arguments: {} }, value.value);
      if (waits(result)) return;
      const issues = result.ok ? [] : result.issues;
      if (then.kind === "value-refused" && !issues.some(({ rule }) => rule === then.rule)) reportMisfit(at(then.line), notRefusedBy(then.rule, issues), [then.rule]);
      return;
    }
    const operation = operationOf(domain, when.operation);
    if (operation === undefined) return;
    const input = yamlOf(run, when.input ?? "");
    if (!input.ok) return reportUnread(at(when.line), input);
    const given = await checked(run, operation.input, input.value);
    if (waits(given) && callImplementation) return;
    const broken = given.ok ? [] : given.issues.filter(({ unwritten }) => unwritten === undefined);
    if (broken.length > 0) {
      if (waits(given) && then.kind === "input-refused") return;
      if (then.kind !== "input-refused") reportMisfit(at(when.line), causeOf(broken), broken.map(({ rule }) => rule), checkTold(domain, operation, broken));
      else if (!broken.some(({ rule }) => rule === then.rule)) reportMisfit(at(then.line), notRefusedBy(then.rule, broken), [then.rule]);
      else if (callImplementation && run.finished && refusedByOwnRules({ models: modelsOf(run) }, operation.input, broken)) {
        const changed = refusedDifference(run, operation, operation.input, input.value);
        if (changed !== undefined) reportThrown(at(line), changed);
      }
      return;
    }
    const { domain: owner, name } = partName(when.operation);
    const pick = (await moduleOf(run, owner))[`${camel(name)}OutputName`];
    if (then.kind === "input-refused") {
      if (!given.ok) return;
      const call = callImplementation ? callOf(run, operation) : pick;
      if (typeof call !== "function") {
        if (Object.keys(operation.typeParameters).length === 0) reportMisfit(at(then.line), notRefusedBy(then.rule, []), [then.rule]);
        return;
      }
      try {
        (call as (input: unknown) => unknown)(given.value);
        reportMisfit(at(then.line), notRefusedBy(then.rule, []), [then.rule]);
      } catch (error) {
        const issues = refusalsOf(run, error);
        if (!callImplementation && (issues.some(({ unwritten }) => unwritten !== undefined) || (error instanceof run.rt.Failure && error.issues.length === 0 && error.reason !== NOT_WRITTEN))) return;
        if (callImplementation && isUnwritten(run, error)) trouble();
        else if (error instanceof OutputChanged || transitionIn(run, error) !== undefined) reportThrown(at(line), error);
        else if (!issues.some(({ rule }) => rule === then.rule)) reportMisfit(at(then.line), notRefusedBy(then.rule, issues), [then.rule]);
      }
      return;
    }
    if (then.kind === "fails") {
      if (!callImplementation || !given.ok) return;
      const call = callOf(run, operation);
      try {
        const result = call(given.value);
        const gave = answerOf(() => shown(result));
        report(at(line), passingScenarioRule, "value" in gave ? [`  gave: ${String(gave.value)}`] : []);
      } catch (error) {
        if (isUnwritten(run, error)) trouble();
        else if (!failedAs(run, error, when.operation)) reportThrown(at(line), error);
        else if (then.reason !== undefined && then.reason !== (error as Runtime.Failure).reason) report(at(line), passingScenarioRule, [`  gave: the reason ${shown((error as Runtime.Failure).reason)}`]);
      }
      return;
    }
    if (then.kind !== "output" && then.kind !== "no-value-output") return;
    const declared = operation.outputs.find((output) => output.name === then.output);
    if (declared === undefined) {
      reportMisfit(at(then.line), `The operation has no output ${then.output}`, [], { allowed: operation.outputs.map((output) => output.name).join(", ") });
      return;
    }
    const expectedText = yamlOf(run, then.kind === "output" ? (then.expected ?? "") : "");
    if (!expectedText.ok) {
      reportUnread(at(then.line), expectedText);
      return;
    }
    const expected: Checked = declared.value === undefined ? { ok: true, value: undefined } : await checked(run, declared.value, expectedText.value);
    if (waits(expected) && callImplementation) return;
    if (!expected.ok) {
      const misfits = expected.issues.filter(({ unwritten }) => unwritten === undefined);
      if (misfits.length > 0) reportMisfit(at(then.line), causeOf(misfits), misfits.map(({ rule }) => rule));
      return;
    }
    if (!given.ok) return;
    const fixed = conditionsOf(operation).length === 0;
    if (typeof pick === "function") {
      let picked: unknown;
      try {
        picked = (pick as (input: unknown) => unknown)(given.value);
      } catch (error) {
        if (isUnwritten(run, error)) waits({ ok: false, unwritten: true });
        else if (fixed || (error instanceof run.rt.Failure && error.operation === operation.urn)) reportMisfit(at(when.line), refusalsOf(run, error).length > 0 ? causeOf(refusalsOf(run, error)) : messageOf(error), refusalsOf(run, error).map(({ rule }) => rule));
        else if (callImplementation) reportThrown(at(line), error);
        return;
      }
      if (!callImplementation) return;
      if (picked !== then.output) {
        report(at(line), passingScenarioRule, [`  gave: the output ${String(picked)}`, ...decidedBy(operation)]);
        return;
      }
    }
    if (!callImplementation) return;
    const call = callOf(run, operation);
    let result: unknown;
    try {
      result = call(given.value);
    } catch (error) {
      if (isUnwritten(run, error)) trouble();
      else reportThrown(at(line), error);
      return;
    }
    const [only] = operation.outputs;
    const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
    if (actual.output !== then.output) {
      report(at(line), passingScenarioRule, [`  gave: the output ${String(actual.output)}`, ...decidedBy(operation)]);
      return;
    }
    if (declared.value === undefined) return;
    const gave = await checked(run, declared.value, actual.value);
    if (waits(gave)) return;
    if (!gave.ok) {
      report(at(line), outputKeepsRulesRule, [causeLine(causeOf(gave.issues))]);
      return;
    }
    const difference = differenceAt(gave.value, expected.value);
    if (difference !== undefined) report(at(line), passingScenarioRule, gaveLines(gave.value, expected.value, difference));
  };
  for (const { path, read } of domain.features) {
    if (read.problems.length > 0) troubled.add(`${domain.model.contract.urn}:operation:${basename(path, ".feature")}`);
    for (const scenario of read.feature?.scenarios ?? []) {
      if (firstOnly && lines.length > 0) return { lines, reports, troubled, refused };
      const { when, then } = scenario;
      const at = (line: Runtime.Decimal): string => `${path}:${line.toString()}`;
      const reached = when.kind === "check" ? [...checksOf(domain, when.definition)] : [when.operation];
      if (skipped.has(at(scenario.line)) || (scope !== undefined && !reached.some((operation) => scope.has(operation)))) continue;
      const tested = then.kind === "value-refused" ? reached.filter((operation) => checkOf(domain, then.rule) === operation) : [];
      current = { place: at(scenario.line), reached: tested.length > 0 ? tested : reached };
      try {
        await judge(scenario, at);
      } catch (error) {
        report(current.place, implementationReturnsRule, [causeLine(error)], thrownTold(run, domain, error));
      }
    }
  }
  return { lines, reports, troubled, refused };
};
