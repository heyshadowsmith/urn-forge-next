import { basename } from "node:path";
import { type Document, parseDocument, visit } from "yaml";
import { cachedIn } from "../cached.ts";
import { slowTold } from "./slow.ts";
import type { Told } from "./told.ts";
import { ruleLines } from "../contract/problem-lines.ts";
import { type Answer, answerOf, type Call, type Difference, finishedDifference, refusalsOf, refusedByOwnRules } from "./finished-app.ts";
import { cycleIn, NOT_WRITTEN, type Rule } from "../contracts/runtime.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { enoughGeneratedInputsRule, generatedInputsPassRule, implementationReturnsRule, inputsInTimeRule, listedTransitionRule, outputKeepsRulesRule, passingScenarioRule, plainNumberRule, sameOutputRule, stepValueFitsTypeRule, type UncheckedCheckStep, type UncheckedFailsStep, type UncheckedNoValueStep, type UncheckedRefusedStep, type UncheckedRunStep, type UncheckedScenario } from "../contracts/scenario-checking.generated.ts";
import { camel, outputNameFunction, schemaName } from "../emit/typescript/names.ts";
import { conditionsOf, type OperationModel, type RuleModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { chainOf, definitionAt, definitionOf, type Models, operationAt, reachedFrom, refsIn, ruleAt } from "../model/find.ts";
import { CORE_RULE, FITS_TYPE, partName } from "../model/parts.ts";
import { pinnedModels, stateChangesOf } from "../model/state-changes.ts";
import { type TimeLimit, within } from "../value-generator/budget.ts";
import { type Checker, filledType, inputsOf, inputTypeOf, modelOf as valueModelOf, plainOf, propertyInputsOf, type Scenarios, seeded } from "../value-generator/value-generator.ts";
import type { Report } from "./blame.ts";
import { inputsWithNumbers } from "../value-generator/code-inputs.ts";
import { differenceAt, gaveLines, pathText, shown } from "./difference.ts";
import type { ContractWithFeatures } from "./domains.ts";
import { notPlainIn } from "./numbers.ts";
import { causeLine, messageOf } from "./cause.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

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
  const answer = answerOf(() => document.toJS() as unknown);
  return "value" in answer ? { ok: true, value: answer.value } : misfit(messageOf(answer.error));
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

export const moduleOf = async (run: Run, domain: string): Promise<GeneratedModule> => cachedIn(run.modules, domain, () => run.engine.load(domain));

class OutputChanged extends Error {
  readonly difference: Difference;

  constructor(rule: string, difference: Difference) {
    super(rule);
    this.difference = difference;
  }
}

const sameAnswer = (first: Answer, second: Answer): boolean => {
  if ("error" in first) return "error" in second && messageOf(first.error) === messageOf(second.error);
  return "value" in second && differenceAt(first.value, second.value) === undefined;
};

const finishedCall = (run: Run, operation: OperationModel, type: TypeModel, call: Call, input: unknown, answer: Answer): Difference | undefined => {
  if (!run.finished || ("error" in answer && isUnwritten(run, answer.error))) return undefined;
  const accepts = (value: unknown): boolean => {
    const schema = loadedSchema(run, type);
    return schema !== undefined && run.rt.parse(schema, value).ok;
  };
  return finishedDifference({ rt: run.rt, models: run.domain.byUrn, enter: run.engine.enter, accepts }, operation, type, call, input, answer);
};

const callOf = (run: Run, operation: OperationModel, type = operation.input) => (input: unknown): unknown => {
  const { domain, name } = partName(operation.urn);
  const call = run.engine.loadFresh(domain)[camel(name)] as Call;
  const entered = run.engine.enter(input);
  const first = answerOf(() => call(entered));
  const difference = sameAnswer(first, answerOf(() => call(entered))) ? finishedCall(run, operation, type, call, input, first) : { told: {}, details: [] };
  if (difference !== undefined) throw new OutputChanged(sameOutputRule.urn, difference);
  if ("error" in first) throw first.error;
  return first.value;
};

const refusedDifference = (run: Run, operation: OperationModel, type: TypeModel, input: unknown): OutputChanged | undefined => {
  const answer = answerOf(() => callOf(run, operation, type)(input));
  return "error" in answer && answer.error instanceof OutputChanged ? answer.error : undefined;
};

export const schemaIn = (loaded: Pick<Run, "rt" | "modules">, models: Models, type: TypeModel): Schema | undefined => {
  if ("kind" in type) return loaded.rt[type.kind]();
  if (!("ref" in type)) return undefined;
  const { domain, name } = partName(type.ref);
  const parameters = Object.keys(definitionOf(models, type)?.typeParameters ?? {});
  const schema = loaded.modules.get(domain)?.[schemaName(name, parameters.length > 0)];
  if (parameters.length === 0) return schema as Schema | undefined;
  const known = parameters.flatMap((parameter) => (type.arguments[parameter] === undefined ? [] : (schemaIn(loaded, models, type.arguments[parameter]) ?? [])));
  return known.length === parameters.length ? (schema as (...schemas: Schema[]) => Schema)(...known) : undefined;
};

const loadedSchema = (run: Run, type: TypeModel): Schema | undefined => schemaIn(run, run.domain.byUrn, type);

const schemaOf = async (run: Run, type: TypeModel): Promise<Schema | undefined> => {
  for (const ref of refsIn(type)) await moduleOf(run, partName(ref).domain);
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

const checked = async (run: Run, type: TypeModel | undefined, value: unknown): Promise<Checked> => {
  if (type === undefined) return { ok: true, value: undefined };
  const schema = await schemaOf(run, type);
  const cycle = schema === undefined ? cycleIn(value) : undefined;
  if (cycle !== undefined) return { ok: false, issues: [{ rule: FITS_TYPE, path: cycle, message: "Must not contain itself" }] };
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

const rulesIn = ({ model, byUrn }: ContractWithFeatures): RuleModel[] => [model, ...byUrn.values()].flatMap(({ rules }) => Object.values(rules));

const checkTold = (domain: ContractWithFeatures, operation: OperationModel, issues: Refused["issues"]): Told => {
  const broken = rulesIn(domain).find((rule) => rule.check === operation.urn && issues.some((issue) => issue.rule === rule.urn));
  return broken === undefined ? {} : { message: `Must be a value that keeps ${broken.urn}, because the check of a rule never gets a value that breaks the rule` };
};

const refusedIn = (run: Run, error: Runtime.Failure): boolean => {
  const { domain, name } = partName(error.operation);
  return run.engine.refusedBy(error, domain, camel(name));
};

const hasOwnReason = (run: Run, error: unknown): error is Runtime.Failure => error instanceof run.rt.Failure && error.issues.length === 0 && error.reason !== NOT_WRITTEN;

const failedAs = (run: Run, error: unknown, operation: string): error is Runtime.Failure => hasOwnReason(run, error) && (error.operation === operation || refusedIn(run, error));

const transitionIn = (run: Run, error: unknown): Pick<Runtime.RuleIssue, "message"> | undefined => refusalsOf(run, error).find(({ rule }) => rule === listedTransitionRule.urn);

const checkOf = ({ byUrn }: ContractWithFeatures, rule: string): string | undefined => ruleAt(byUrn, rule)?.check;

const checksOf = (domain: ContractWithFeatures, definition: string): Set<string> =>
  new Set([...reachedFrom(domain.byUrn, definition)].flatMap((urn) => (definitionAt(domain.byUrn, urn)?.rules ?? []).flatMap(({ rule }) => checkOf(domain, rule) ?? [])));

const isOwnCheck = (check: string): boolean => check !== "none" && partName(check).domain !== "core";

const thrownTold = (run: Run, domain: ContractWithFeatures, error: unknown): Told => {
  if (typeof error !== "object" || error === null) return {};
  const thrower = rulesIn(domain)
    .flatMap(({ check }) => (isOwnCheck(check) ? [partName(check)] : []))
    .find((check) => run.engine.refusedBy(error, check.domain, camel(check.name)));
  return thrower === undefined ? {} : { found: `${camel(thrower.name)} throws an error` };
};

export const plainValue = (run: Pick<Run, "rt">, value: ValueModel): unknown => plainOf(value, (decimal) => run.rt.Decimal.of(decimal));

const outputOf = ({ outputs: [only, ...others] }: OperationModel, result: unknown) => (others.length === 0 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };

const failsToPick = (run: Run, operation: OperationModel, error: unknown): boolean => conditionsOf(operation).length === 0 || (error instanceof run.rt.Failure && error.operation === operation.urn);

interface Broken {
  rule: Rule;
  told?: Told;
  details: string[];
}

const brokenByThrow = (run: Run, domain: ContractWithFeatures, error: unknown): Broken => ({ rule: implementationReturnsRule, details: [causeLine(error)], told: thrownTold(run, domain, error) });

const brokenByCall = (run: Run, error: unknown): Broken | undefined => {
  if (error instanceof OutputChanged) return { rule: sameOutputRule, ...error.difference };
  const transition = transitionIn(run, error);
  return transition === undefined ? undefined : { rule: listedTransitionRule, told: { message: transition.message }, details: [] };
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

const alwaysHolds = ({ model, byUrn }: ContractWithFeatures, { urn, input }: OperationModel): boolean => {
  const checked = Object.values(model.rules).find(({ check }) => check === urn);
  return checked !== undefined && chainOf(byUrn, definitionOf(byUrn, input)?.properties?.["value"]?.type).some(({ rules }) => rules.some(({ rule }) => rule === checked.urn));
};

interface Thrown {
  error: unknown;
  value: unknown;
}

const syncChecker = (run: Run, thrown: Thrown[]): Checker => (type, value) => {
  const schema = loadedSchema(run, type);
  if (schema === undefined) return undefined;
  const plain = plainValue(run, value);
  const entered = run.engine.enter(plain);
  let parsed: ReturnType<typeof Runtime.parse>;
  try {
    parsed = run.rt.parse(schema, entered);
  } catch (error) {
    thrown.push({ error, value: plain });
    throw error;
  }
  if (parsed.ok) return [];
  noteUnwritten(run, parsed.issues);
  return parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

const countedChecker =
  (checker: Checker, refusals: Map<string, number>): Checker =>
  (type, value) => {
    const issues = checker(type, value);
    for (const { rule } of issues ?? []) if (!rule.startsWith(CORE_RULE)) refusals.set(rule, (refusals.get(rule) ?? 0) + 1);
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
    if (known.length < REFUSED_TRIED && refusedByOwnRules({ models: run.domain.byUrn }, type, issues ?? [])) keep.set(place, [...known, value]);
    return issues;
  };
};

const mostRefusing = (refusals: Map<string, number>): string | undefined => [...refusals].toSorted(([, one], [, other]) => other - one)[0]?.[0];

const pickedBy = (pick: unknown, input: unknown): Answer | undefined => (typeof pick === "function" ? answerOf(() => (pick as Call)(input)) : undefined);

const brokenOn = async (run: Run, operation: OperationModel, call: Call, input: unknown): Promise<(Broken & { cause?: unknown }) | "unwritten" | undefined> => {
  const rule = generatedInputsPassRule;
  try {
    const actual = outputOf(operation, call(input));
    const declared = operation.outputs.find((output) => output.name === actual.output);
    if (declared === undefined) return { rule, details: [] };
    const output = await checked(run, declared.value && filledType(declared.value, operation.typeParameters), actual.value);
    return output.ok ? undefined : { rule, details: [], cause: causeOf(output.issues) };
  } catch (error) {
    if (isUnwritten(run, error)) return "unwritten";
    if (failedAs(run, error, operation.urn)) return undefined;
    const [refusal] = refusalsOf(run, error);
    if (refusal !== undefined) return brokenByCall(run, error) ?? { rule, details: [], cause: causeOf([refusal]) };
    return brokenByCall(run, error) ?? { rule, told: { message: "Must give an output for each generated input, and not throw" }, details: [], cause: error };
  }
};

interface Tried {
  lines: string[];
  warnings: string[];
  input?: { value: unknown };
}

const inputLines = ({ input }: Tried): string[] => (input === undefined ? [] : [`  input: ${shown(input.value)}`]);

const tryInputs = async (run: Run, domain: ContractWithFeatures, name: string, given: Scenarios | undefined, startLimit: () => TimeLimit, tried: Tried): Promise<void> => {
  const { contract, operations } = domain.model;
  const operation = operations[name]!;
  const told = (rule: Rule, more?: Told & { severity?: string }): string[] => ruleLines(`${domain.contract}#/operations/${name}`, rule, more);
  const type = inputTypeOf(operation);
  const call = callOf(run, operation, type);
  const pick = (await moduleOf(run, contract.domain))[outputNameFunction(name)];
  await schemaOf(run, type);
  const thrown: Thrown[] = [];
  const refusals = new Map<string, number>();
  const refusedInputs = new Map<string, ValueModel[]>();
  const checker = countedChecker(keptRefusals(run, syncChecker(run, thrown), type, refusedInputs), refusals);
  const made: ValueModel[] = [];
  const generated = within(
    startLimit(),
    () => propertyInputsOf(domain.byUrn, type, checker, seeded(`${contract.urn}@${contract.version}#${name}`), PROPERTY_INPUTS, given, statesTried(domain, operation, type, checker, given?.inputs ?? []), made),
    (slowest) => tried.lines.push(...told(inputsInTimeRule, slowTold(slowest))),
  );
  const broken = thrown.find(({ error }) => thrownTold(run, domain, error).found !== undefined);
  if (broken !== undefined) {
    tried.input = broken;
    throw broken.error;
  }
  const { inputs, refused, own, every } = generated?.made ?? { inputs: made, refused: 0, own: 0, every: false };
  let called = 0;
  const late = startLimit();
  for (const input of inputs) {
    tried.input = { value: plainValue(run, input) };
    const given = await checked(run, type, plainValue(run, input));
    if (!given.ok) continue;
    const picked = pickedBy(pick, given.value);
    if (picked !== undefined && "error" in picked && failsToPick(run, operation, picked.error)) continue;
    called += 1;
    const found = await brokenOn(run, operation, call, given.value);
    if (found === "unwritten") return;
    if (found !== undefined) {
      const { rule, told: more, details, cause } = found;
      tried.lines.push(...told(rule, more), ...(cause === undefined ? [] : [causeLine(cause)]), ...(details.length > 0 ? details : inputLines(tried)));
      return;
    }
    if (!late()) continue;
    if (generated !== undefined) tried.lines.push(...told(inputsInTimeRule, { message: "Must answer its generated inputs within the time budget" }), `  inputs: ${String(called)} of ${String(inputs.length)}`, ...inputLines(tried));
    return;
  }
  if (generated === undefined) return;
  for (const value of [...refusedInputs.values()].flat()) {
    const changed = refusedDifference(run, operation, type, plainValue(run, value));
    if (changed === undefined) continue;
    tried.lines.push(...told(sameOutputRule, changed.difference.told), ...changed.difference.details);
    return;
  }
  const ran = own + called;
  if ((every && ran > 0) || alwaysHolds(domain, operation) || ran >= ENOUGH_INPUTS || refused + inputs.length - called < ENOUGH_INPUTS) return;
  const refuser = mostRefusing(refusals);
  tried.warnings.push(...told(enoughGeneratedInputsRule, { severity: "warning" }), `  inputs: ${String(ran)}`, ...(refuser === undefined ? [] : [`  refused by: ${refuser}`]));
};

export const propertyLines = async (run: Run, domain: ContractWithFeatures, startLimit: () => TimeLimit): Promise<{ lines: string[]; warnings: string[] }> => {
  const { model } = domain;
  for (const used of [model, ...Object.keys(model.uses).flatMap((urn) => domain.byUrn.get(urn) ?? [])]) await moduleOf(run, used.contract.domain).catch(() => undefined);
  await moduleOf(run, model.contract.domain);
  const scenarios = scenariosOf(run, domain);
  const found: Tried[] = [];
  for (const [name, { urn }] of Object.entries(model.operations)) {
    const tried: Tried = { lines: [], warnings: [] };
    found.push(tried);
    try {
      await tryInputs(run, domain, name, scenarios.get(urn), startLimit, tried);
    } catch (error) {
      tried.lines.push(...ruleLines(`${domain.contract}#/operations/${name}`, implementationReturnsRule, thrownTold(run, domain, error)), ...inputLines(tried), causeLine(error));
    }
  }
  return { lines: found.flatMap(({ lines }) => lines), warnings: found.flatMap(({ warnings }) => warnings) };
};

export interface Probe {
  name: string;
  input: ValueModel;
  shown: string;
  answer?: Answer;
}

const PROBES = 200;
const MOST_NUMBERED = 400;
const MOST_REFUSED = 200;

export interface Probes {
  probes: Probe[];
  every: boolean;
  took: number;
}

const answerTo = async (run: Run, domain: ContractWithFeatures, name: string, input: ValueModel): Promise<Answer | undefined> => {
  const module = await moduleOf(run, domain.model.contract.domain);
  const given = await checked(run, inputTypeOf(domain.model.operations[name]!), plainValue(run, input));
  return given.ok ? answerOf(() => (module[camel(name)] as Call)(given.value)) : undefined;
};

const checkedValues = (run: Run, { features, byUrn }: ContractWithFeatures, { input }: OperationModel): ValueModel[] => {
  const properties = definitionOf(byUrn, input)?.properties ?? {};
  const type = properties["value"]?.type;
  if (type === undefined || !("ref" in type) || Object.keys(properties).length > 1) return [];
  return features.flatMap(({ read }) => read.feature?.scenarios ?? []).flatMap(({ when }) => {
    if (when.kind !== "check" || when.definition !== type.ref) return [];
    const read = yamlOf(run, when.value ?? "");
    const value = read.ok && cycleIn(read.value) === undefined ? valueModelOf(read.value) : undefined;
    return value === undefined ? [] : [{ map: { value } }];
  });
};

export const probesOf = async (run: Run, domain: ContractWithFeatures, name: string, startLimit: () => TimeLimit, numbers: readonly string[] = []): Promise<Probes> => {
  const operation = domain.model.operations[name]!;
  const type = inputTypeOf(operation);
  await schemaOf(run, type);
  const refused = new Map<string, ValueModel>();
  const whole = JSON.stringify(type);
  const refuses = alwaysHolds(domain, operation);
  const plain = syncChecker(run, []);
  const checker: Checker = (at, value) => {
    const issues = plain(at, value);
    if (refuses && refused.size < MOST_REFUSED && issues?.some(({ rule }) => checkOf(domain, rule) === operation.urn) && JSON.stringify(at) === whole) refused.set(JSON.stringify(value), value);
    return issues;
  };
  const given = scenariosOf(run, domain).get(operation.urn);
  const inputs: ValueModel[] = [];
  const own = given?.inputs ?? [];
  const first = [...inputsWithNumbers(refuses ? [...own, ...checkedValues(run, domain, operation)] : own, numbers, MOST_NUMBERED), ...statesTried(domain, operation, type, checker, own)];
  const made = within(startLimit(), () => propertyInputsOf(domain.byUrn, type, checker, seeded(`${operation.urn}#probe`), PROBES, given, first, inputs));
  const probes: Probe[] = [];
  const limit = startLimit();
  const started = limit.now?.() ?? 0;
  for (const input of inputs) {
    const answer = await answerTo(run, domain, name, input);
    if (answer !== undefined) probes.push({ name, input, shown: shown(plainValue(run, input)), answer });
  }
  for (const input of refused.values()) probes.push({ name, input, shown: shown(plainValue(run, input)) });
  return { probes: probes.toSorted((one, other) => one.shown.length - other.shown.length), every: made?.made.every === true, took: (limit.now?.() ?? 0) - started };
};

export const toldApart = async (changed: Run, domain: ContractWithFeatures, probes: readonly Probe[]): Promise<Probe | undefined> => {
  for (const probe of probes) {
    const answer = await answerTo(changed, domain, probe.name, probe.input);
    const same = probe.answer === undefined || answer === undefined ? probe.answer === answer : sameAnswer(probe.answer, answer);
    if (!same) return probe;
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

interface Judging {
  run: Run;
  domain: ContractWithFeatures;
  callImplementation: boolean;
  outcome: Outcome;
  path: string;
  scenario: UncheckedScenario;
  reached: string[];
}

const placeOf = ({ path, scenario }: Pick<Judging, "path" | "scenario">, line = scenario.line): string => `${path}:${line.toString()}`;

const trouble = ({ outcome, reached }: Judging): void => {
  for (const operation of reached) outcome.troubled.add(operation);
};

const report = (judging: Judging, { rule, told, details }: Broken, line?: Runtime.Decimal, checks: string[] = []): void => {
  const { outcome, reached } = judging;
  const lines = [...ruleLines(placeOf(judging, line), rule, told), ...details];
  const runs = reached.map((operation) => camel(partName(operation).name));
  outcome.lines.push(...lines);
  outcome.reports.push({ fails: rule === stepValueFitsTypeRule ? [] : runs, runs: [...runs, ...checks], lines });
  outcome.refused.add(placeOf(judging));
  trouble(judging);
};

const reportDifferent = (judging: Judging, details: string[]): void => report(judging, { rule: passingScenarioRule, details });

const reportOutput = (judging: Judging, operation: OperationModel, output: unknown): void => reportDifferent(judging, [`  gave: the output ${String(output)}`, ...decidedBy(operation)]);

const reportThrown = (judging: Judging, error: unknown): void => {
  const { run, domain } = judging;
  const [refusal] = refusalsOf(run, error);
  const refused = refusal === undefined ? undefined : { rule: outputKeepsRulesRule, details: [causeLine(causeOf([refusal]))] };
  report(judging, brokenByCall(run, error) ?? refused ?? brokenByThrow(run, domain, error));
};

const reportMisfit = (judging: Judging, line: Runtime.Decimal, cause: string, rules: string[] = [], told: Told = {}): void => {
  const checks = rules.flatMap((rule) => checkOf(judging.domain, rule) ?? []).filter(isOwnCheck).map((check) => camel(partName(check).name));
  const [decider] = judging.callImplementation ? checks : [];
  report(judging, { rule: stepValueFitsTypeRule, told, details: [causeLine(cause), ...(decider === undefined ? [] : [`  decided by: ${decider} in the implementation`])] }, line, checks);
};

const reportUnlessRefusedBy = (judging: Judging, { rule, line }: UncheckedRefusedStep, issues: Refused["issues"]): void => {
  const [first] = issues;
  if (!issues.some((issue) => issue.rule === rule)) reportMisfit(judging, line, first === undefined ? `${rule} does not refuse it` : `${first.rule} refuses it, and not ${rule}`, [rule]);
};

const yamlAt = (judging: Judging, line: Runtime.Decimal, text = ""): { value: unknown } | undefined => {
  const found = yamlOf(judging.run, text);
  if (found.ok) return found;
  report(judging, { rule: found.rule, details: [causeLine(found.cause)] }, line);
  return undefined;
};

const waits = (judging: Judging, found: Checked): boolean => {
  const waiting = !found.ok && found.unwritten === true;
  if (waiting && judging.callImplementation) trouble(judging);
  return waiting;
};

const brokenIn = (found: Checked): Refused["issues"] => (found.ok ? [] : found.issues.filter(({ unwritten }) => unwritten === undefined));

const judgeValue = async (judging: Judging, when: UncheckedCheckStep): Promise<void> => {
  const { run, scenario: { then } } = judging;
  const value = yamlAt(judging, when.line, when.value);
  if (value === undefined) return;
  const result = await checked(run, { ref: when.definition, arguments: {} }, value.value);
  if (!waits(judging, result) && then.kind === "value-refused") reportUnlessRefusedBy(judging, then, result.ok ? [] : result.issues);
};

const judgeBroken = (judging: Judging, when: UncheckedRunStep, operation: OperationModel, input: unknown, broken: Refused["issues"]): void => {
  const { run, domain, callImplementation, scenario: { then } } = judging;
  if (then.kind !== "input-refused") reportMisfit(judging, when.line, causeOf(broken), broken.map(({ rule }) => rule), checkTold(domain, operation, broken));
  else if (!callImplementation || !run.finished || !broken.some(({ rule }) => rule === then.rule) || !refusedByOwnRules({ models: domain.byUrn }, operation.input, broken)) reportUnlessRefusedBy(judging, then, broken);
  else {
    const changed = refusedDifference(run, operation, operation.input, input);
    if (changed !== undefined) reportThrown(judging, changed);
  }
};

const judgeRefused = (judging: Judging, then: UncheckedRefusedStep, operation: OperationModel, given: unknown, pick: unknown): void => {
  const { run, callImplementation } = judging;
  const call = callImplementation ? callOf(run, operation) : pick;
  if (typeof call !== "function") {
    if (Object.keys(operation.typeParameters).length === 0) reportUnlessRefusedBy(judging, then, []);
    return;
  }
  const answer = answerOf(() => (call as Call)(given));
  if ("value" in answer) return reportUnlessRefusedBy(judging, then, []);
  const { error } = answer;
  const issues = refusalsOf(run, error);
  if (!callImplementation && (issues.some(({ unwritten }) => unwritten !== undefined) || hasOwnReason(run, error))) return;
  if (callImplementation && isUnwritten(run, error)) trouble(judging);
  else if (brokenByCall(run, error) !== undefined) reportThrown(judging, error);
  else reportUnlessRefusedBy(judging, then, [...issues]);
};

const judgeFails = (judging: Judging, { reason }: UncheckedFailsStep, operation: OperationModel, given: unknown): void => {
  const { run } = judging;
  const answer = answerOf(() => callOf(run, operation)(given));
  if ("value" in answer) {
    const gave = answerOf(() => shown(answer.value));
    return reportDifferent(judging, "value" in gave ? [`  gave: ${String(gave.value)}`] : []);
  }
  const { error } = answer;
  if (isUnwritten(run, error)) trouble(judging);
  else if (!failedAs(run, error, operation.urn)) reportThrown(judging, error);
  else if (reason !== undefined && reason !== error.reason) reportDifferent(judging, [`  gave: the reason ${shown(error.reason)}`]);
};

const judgeOutput = async (judging: Judging, when: UncheckedRunStep, then: UncheckedNoValueStep & { expected?: string }, operation: OperationModel, given: Checked, pick: unknown): Promise<void> => {
  const { run, callImplementation } = judging;
  const declared = operation.outputs.find((output) => output.name === then.output);
  if (declared === undefined) return reportMisfit(judging, then.line, `The operation has no output ${then.output}`, [], { allowed: operation.outputs.map((output) => output.name).join(", ") });
  const text = yamlAt(judging, then.line, then.expected);
  if (text === undefined) return;
  const expected = await checked(run, declared.value, text.value);
  if (waits(judging, expected) && callImplementation) return;
  const misfits = brokenIn(expected);
  if (misfits.length > 0) reportMisfit(judging, then.line, causeOf(misfits), misfits.map(({ rule }) => rule));
  if (!expected.ok || !given.ok) return;
  const picked = pickedBy(pick, given.value);
  if (picked !== undefined && "error" in picked) {
    const { error } = picked;
    const refusals = refusalsOf(run, error);
    if (isUnwritten(run, error)) waits(judging, { ok: false, issues: [], unwritten: true });
    else if (failsToPick(run, operation, error)) reportMisfit(judging, when.line, refusals.length > 0 ? causeOf([...refusals]) : messageOf(error), refusals.map(({ rule }) => rule));
    else if (callImplementation) reportThrown(judging, error);
    return;
  }
  if (!callImplementation) return;
  if (picked !== undefined && picked.value !== then.output) return reportOutput(judging, operation, picked.value);
  const answer = answerOf(() => callOf(run, operation)(given.value));
  if ("error" in answer) return isUnwritten(run, answer.error) ? trouble(judging) : reportThrown(judging, answer.error);
  const actual = outputOf(operation, answer.value);
  if (actual.output !== then.output) return reportOutput(judging, operation, actual.output);
  const gave = await checked(run, declared.value, actual.value);
  if (waits(judging, gave)) return;
  if (!gave.ok) return report(judging, { rule: outputKeepsRulesRule, details: [causeLine(causeOf(gave.issues))] });
  const difference = differenceAt(gave.value, expected.value);
  if (difference !== undefined) reportDifferent(judging, gaveLines(gave.value, expected.value, difference));
};

const judgeRun = async (judging: Judging, when: UncheckedRunStep): Promise<void> => {
  const { run, domain, callImplementation, scenario: { then } } = judging;
  const operation = operationAt(domain.byUrn, when.operation);
  if (operation === undefined) return;
  const input = yamlAt(judging, when.line, when.input);
  if (input === undefined) return;
  const given = await checked(run, operation.input, input.value);
  const waiting = waits(judging, given);
  if (waiting && callImplementation) return;
  const broken = brokenIn(given);
  if (broken.length > 0) return waiting && then.kind === "input-refused" ? undefined : judgeBroken(judging, when, operation, input.value, broken);
  const pick = (await moduleOf(run, partName(when.operation).domain))[outputNameFunction(partName(when.operation).name)];
  if (then.kind === "output" || then.kind === "no-value-output") return judgeOutput(judging, when, then, operation, given, pick);
  if (!given.ok) return;
  if (then.kind === "input-refused") judgeRefused(judging, then, operation, given.value, pick);
  if (then.kind === "fails" && callImplementation) judgeFails(judging, then, operation, given.value);
};

export const scenarioOutcome = async (run: Run, domain: ContractWithFeatures, { callImplementation, scope, firstOnly = false, skipped = new Set() }: Judged): Promise<Outcome> => {
  const outcome: Outcome = { lines: [], reports: [], troubled: new Set(), refused: new Set() };
  for (const { path, read } of domain.features) {
    if (read.problems.length > 0) outcome.troubled.add(`${domain.model.contract.urn}:operation:${basename(path, ".feature")}`);
    for (const scenario of read.feature?.scenarios ?? []) {
      if (firstOnly && outcome.lines.length > 0) return outcome;
      const { when, then } = scenario;
      const reached = when.kind === "check" ? [...checksOf(domain, when.definition)] : [when.operation];
      if (skipped.has(placeOf({ path, scenario })) || (scope !== undefined && !reached.some((operation) => scope.has(operation)))) continue;
      const tested = then.kind === "value-refused" ? reached.filter((operation) => checkOf(domain, then.rule) === operation) : [];
      const judging: Judging = { run, domain, callImplementation, outcome, path, scenario, reached: tested.length > 0 ? tested : reached };
      try {
        await (when.kind === "check" ? judgeValue(judging, when) : judgeRun(judging, when));
      } catch (error) {
        report(judging, brokenByThrow(run, domain, error));
      }
    }
  }
  return outcome;
};
