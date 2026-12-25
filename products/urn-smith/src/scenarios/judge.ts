import { basename } from "node:path";
import { type Document, parseDocument, visit } from "yaml";
import { problemLines } from "../contract/problem-lines.ts";
import { cycleIn, NOT_WRITTEN } from "../contracts/runtime.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { enoughGeneratedInputsRule, generatedInputsPassRule, sameOutputRule, type Scenario } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/part-name.ts";
import { conditionsOf, type DomainModel, type OperationModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { type TimeLimit, within } from "../value-generator/budget.ts";
import { type Checker, filledType, modelOf as valueModelOf, plainOf, propertyInputsOf, type Scenarios, seeded } from "../value-generator/value-generator.ts";
import { pathText, written } from "./difference.ts";
import type { ContractWithFeatures } from "./domains.ts";
import { notPlainIn } from "./numbers.ts";
import type { CallsSeen, EndSeen, ErrorSeen, InputSeen, IssueSeen, OperationSeen, PickSeen, ScenarioSeen, ValueSeen } from "./seen.ts";
import { type Found, problemsOf, propertyVerdict, scenarioVerdict } from "./verdict.ts";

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
}

export const runOf = (engine: Engine, domain: ContractWithFeatures): Run => ({ rt: engine.runtime, modules: new Map(), domain, engine, unwritten: new Set() });

interface YamlRead {
  numbers: string[];
  fault?: string;
  value?: unknown;
}

const plainJs = (document: Document): Omit<YamlRead, "numbers"> => {
  try {
    return { value: document.toJS() as unknown };
  } catch (error) {
    return { fault: messageOf(error) };
  }
};

const yamlOf = (run: Run, text: string): YamlRead => {
  const document = parseDocument(text);
  const [unreadable] = document.errors;
  if (unreadable !== undefined) return { numbers: [], fault: unreadable.message.split("\n")[0]!.replace(/:$/u, "") };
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
  return { numbers, ...(endless === undefined ? plainJs(document) : { fault: `The alias *${endless} is inside the value that it names` }) };
};

const isRead = ({ numbers, fault }: YamlRead): boolean => fault === undefined && notPlainIn(numbers) === undefined;

export const moduleOf = (run: Run, domain: string): GeneratedModule => {
  const known = run.modules.get(domain);
  if (known !== undefined) return known;
  const loaded = run.engine.load(domain);
  run.modules.set(domain, loaded);
  return loaded;
};

export const messageOf = (error: unknown): string => String((error as { message?: unknown } | null | undefined)?.message ?? error);

const issuesSeen = (issues: readonly Pick<Runtime.RuleIssue, "rule" | "path" | "message" | "fix">[]): IssueSeen[] => issues.map(({ rule, path, message, fix }) => ({ rule, at: pathText(path), message, fix }));

const errorSeen = (run: Run, error: unknown): ErrorSeen => {
  const message = messageOf(error);
  if (!(error instanceof run.rt.Failure)) return { message, issues: [], refused: false, unwritten: false };
  const { operation, reason, issues } = error;
  const { domain, name } = partName(operation);
  if (reason === NOT_WRITTEN) run.unwritten.add(operation);
  const unwritten = noteUnwritten(run, issues) || reason === NOT_WRITTEN;
  return { message, operation, reason, issues: issuesSeen(issues), refused: run.engine.refusedBy(error, domain, camel(name)), unwritten };
};

const endSeen = (run: Run, call: () => unknown): EndSeen => {
  try {
    return { result: call() };
  } catch (error) {
    return { error: errorSeen(run, error) };
  }
};

const callsSeen = (run: Run, urn: string, input: unknown): CallsSeen => {
  const { domain, name } = partName(urn);
  const call = run.engine.loadFresh(domain)[camel(name)] as (input: unknown) => unknown;
  const entered = run.engine.enter(input);
  const first = endSeen(run, () => call(entered));
  return { first, second: endSeen(run, () => call(entered)) };
};

const pickSeen = (run: Run, urn: string, input: unknown): PickSeen | undefined => {
  const { domain, name } = partName(urn);
  const pick = moduleOf(run, domain)[`${camel(name)}OutputName`];
  if (typeof pick !== "function") return undefined;
  const { result, error } = endSeen(run, () => (pick as (input: unknown) => unknown)(input));
  return error === undefined ? { output: String(result) } : { error };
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

const schemaOf = (run: Run, type: TypeModel): Schema | undefined => {
  for (const ref of refsOf(type)) moduleOf(run, partName(ref).domain);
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

type Checked = Omit<ValueSeen, "numbers">;

const checked = (run: Run, type: TypeModel, value: unknown): Checked => {
  const schema = schemaOf(run, type);
  const cycle = schema === undefined ? cycleIn(value) : undefined;
  if (cycle !== undefined) return { issues: issuesSeen([{ rule: "urn:urn-smith:core:rule:value-fits-type", path: cycle, message: "Must not contain itself", fix: "Use a value that ends, as a JSON value does" }]), unwritten: false };
  if (schema === undefined) return { issues: [], unwritten: false, value: run.engine.enter(decimals(run, value)) };
  const parsed = run.rt.parse(schema, run.engine.enter(value));
  noteUnwritten(run, parsed.warnings);
  return parsed.ok ? { issues: [], unwritten: false, value: parsed.value } : { issues: issuesSeen(parsed.issues), unwritten: noteUnwritten(run, parsed.issues) };
};

const valueSeen = (run: Run, type: TypeModel, text: string): ValueSeen => {
  const { numbers, fault, value } = yamlOf(run, text);
  if (fault !== undefined || !isRead({ numbers })) return { numbers, ...(fault === undefined ? {} : { fault }), issues: [], unwritten: false };
  return { numbers, ...checked(run, type, value) };
};

const keptOf = (run: Run, { outputs }: OperationModel, filled: (type: TypeModel) => TypeModel) => (output: string, value: unknown): ValueSeen => ({ numbers: [], ...checked(run, filled(outputs.find(({ name }) => name === output)!.value!), value) });

const modelOf = (domain: ContractWithFeatures, contract: string): DomainModel | undefined => domain.byUrn.get(contract) ?? (domain.model.contract.urn === contract ? domain.model : undefined);

const operationOf = (domain: ContractWithFeatures, urn: string): OperationModel | undefined => {
  const { contract, name } = partName(urn);
  return modelOf(domain, contract)?.operations[name];
};

const operationSeen = (domain: ContractWithFeatures, operation: OperationModel): OperationSeen => {
  const { urn, input, outputs } = operation;
  const value = "ref" in input ? partName(input.ref) : undefined;
  const type = value === undefined ? undefined : modelOf(domain, value.contract)?.definitions[value.name]?.properties?.["value"]?.type;
  const checks = [domain.model, ...domain.byUrn.values()].flatMap(({ rules }) => Object.values(rules)).filter(({ check }) => check === urn);
  return { urn, outputs: outputs.map((output) => ({ name: output.name, valued: output.value !== undefined })), conditions: conditionsOf(operation), checks: checks.map((rule) => rule.urn), ...(type !== undefined && "ref" in type ? { definition: type.ref } : {}) };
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

const UNREAD = (): ValueSeen => ({ numbers: [], issues: [], unwritten: false });

const scenariosOf = (run: Run, domain: ContractWithFeatures): Map<string, Scenarios> => {
  const found = new Map<string, Scenarios>(Object.values(domain.model.operations).map(({ urn }) => [urn, { inputs: [], values: [] }]));
  const values: ValueModel[] = [];
  for (const { when } of domain.features.flatMap(({ read }) => read.feature?.scenarios ?? [])) {
    const read = yamlOf(run, (when.kind === "run" ? when.input : when.value) ?? "");
    const value = isRead(read) && cycleIn(read.value) === undefined ? valueModelOf(read.value) : undefined;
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
  const parsed = run.rt.parse(schema, run.engine.enter(plainOf(value, (decimal) => run.rt.Decimal.of(decimal))));
  if (parsed.ok) return [];
  noteUnwritten(run, parsed.issues);
  return parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

export const foundLines = ({ place, details, ...found }: Found): string[] => [...problemLines(place, found), ...details];

export const propertyLines = (run: Run, domain: ContractWithFeatures, troubled: Set<string>, startLimit: () => TimeLimit): { lines: string[]; warnings: string[]; failed: string[] } => {
  const { model } = domain;
  for (const used of [model, ...Object.keys(model.uses).flatMap((urn) => domain.byUrn.get(urn) ?? [])]) endSeen(run, () => moduleOf(run, used.contract.domain));
  moduleOf(run, model.contract.domain);
  const lines: string[] = [];
  const warnings: string[] = [];
  const failed: string[] = [];
  const scenarios = scenariosOf(run, domain);
  const inRun = (value: ValueModel): unknown => plainOf(value, (decimal) => run.rt.Decimal.of(decimal));
  for (const [name, operation] of Object.entries(model.operations)) {
    const { urn, input, typeParameters } = operation;
    if (troubled.has(urn)) continue;
    const random = seeded(`${model.contract.urn}@${model.contract.version}#${name}`);
    const filled = (type: TypeModel): TypeModel => filledType(type, typeParameters);
    schemaOf(run, filled(input));
    const generated = within(startLimit(), () => propertyInputsOf(domain.byUrn, filled(input), syncChecker(run), random, PROPERTY_INPUTS, scenarios.get(urn)));
    const { inputs, refused, own } = generated?.made ?? { inputs: [], refused: 0, own: 0 };
    const seen = function* (): Generator<InputSeen> {
      for (const made of inputs) {
        const given = checked(run, filled(input), inRun(made));
        yield { text: () => written(inRun(made)), fits: given.issues.length === 0, picked: () => pickSeen(run, urn, given.value), calls: () => callsSeen(run, urn, given.value), kept: keptOf(run, operation, filled) };
      }
    };
    const verdict = propertyVerdict({ place: `${domain.contract}#/operations/${name}`, operation: operationSeen(domain, operation), inTime: generated !== undefined, own, refused, made: inputs.length, inputs: seen() });
    for (const each of problemsOf(verdict)) {
      if (each.rule === enoughGeneratedInputsRule.urn) warnings.push(...foundLines({ ...each, severity: "warning" }));
      else lines.push(...foundLines(each));
      if (each.rule === generatedInputsPassRule.urn || each.rule === sameOutputRule.urn) failed.push(urn);
    }
    if (verdict === "waits") failed.push(urn);
  }
  return { lines, warnings, failed };
};

interface Outcome {
  lines: string[];
  troubled: Set<string>;
}

const scenarioSeen = (run: Run, domain: ContractWithFeatures, callImplementation: boolean, path: string, scenario: Scenario): ScenarioSeen => {
  const { when, then } = scenario;
  if (when.kind === "check") {
    return { path, scenario, operation: { urn: "", outputs: [], conditions: [], checks: [] }, given: () => valueSeen(run, { ref: when.definition, arguments: {} }, when.value!), expected: UNREAD, picked: () => undefined, calls: () => undefined, kept: UNREAD };
  }
  const operation = operationOf(domain, when.operation)!;
  const input = valueSeen(run, operation.input, when.input!);
  const picks = callImplementation || conditionsOf(operation).length === 0;
  return {
    path,
    scenario,
    operation: operationSeen(domain, operation),
    given: () => input,
    expected: () => (then.kind === "output" ? valueSeen(run, operation.outputs.find(({ name }) => name === then.output)!.value!, then.expected!) : UNREAD()),
    picked: () => (picks ? pickSeen(run, when.operation, input.value) : undefined),
    calls: () => (callImplementation ? callsSeen(run, when.operation, input.value) : undefined),
    kept: keptOf(run, operation, (type) => type),
  };
};

export const scenarioOutcome = (run: Run, domain: ContractWithFeatures, callImplementation: boolean, scope?: Set<string>, firstOnly = false): Outcome => {
  const lines: string[] = [];
  const troubled = new Set<string>();
  for (const { path, read } of domain.features) {
    if (read.problems.length > 0) troubled.add(`${domain.model.contract.urn}:operation:${basename(path, ".feature")}`);
    for (const scenario of read.feature?.scenarios ?? []) {
      if (firstOnly && lines.length > 0) return { lines, troubled };
      const { when } = scenario;
      const reached = when.kind === "check" ? [...checksOf(domain, when.definition)] : [when.operation];
      if (scope !== undefined && !reached.some((operation) => scope.has(operation))) continue;
      const verdict = scenarioVerdict(scenarioSeen(run, domain, callImplementation, path, scenario));
      lines.push(...problemsOf(verdict).flatMap(foundLines));
      if (when.kind === "run" && verdict !== "passed") troubled.add(when.operation);
    }
  }
  return { lines, troubled };
};
