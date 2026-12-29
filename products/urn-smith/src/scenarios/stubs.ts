import { basename, dirname, join } from "node:path";
import { type ScalarTag, stringify } from "yaml";
import { problemLines } from "../contract/problem-lines.ts";
import { inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, functionName, outputNameFunction, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, edgesOf, filledType, inputsOf, plainOf, propertyInputsOf, seeded } from "../value-generator/value-generator.ts";
import { conditionsOf, type DomainModel, type OperationModel, type RuleModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { pinnedModels, stateChangesOf, transitionsIn } from "../model/state-changes.ts";
import { tick, type TimeLimit, within } from "../value-generator/budget.ts";
import { written } from "./difference.ts";
import type { GeneratedModule } from "./judge.ts";
import { problem } from "./read.ts";
import { slowTold } from "./slow.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

export interface BuiltModules {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
}

interface LoadedModules extends BuiltModules {
  models: Map<string, DomainModel>;
}

const schemaOf = (loaded: LoadedModules, type: TypeModel): Schema | undefined => {
  if ("kind" in type) return loaded.rt[type.kind]();
  if (!("ref" in type)) return undefined;
  const { contract, domain, name } = partName(type.ref);
  const module = loaded.modules.get(domain);
  const parameters = Object.keys(loaded.models.get(contract)?.definitions[name]?.typeParameters ?? {});
  const given = parameters.map((parameter) => (type.arguments[parameter] === undefined ? undefined : schemaOf(loaded, type.arguments[parameter])));
  if (given.length === 0) return module?.[`${pascal(name)}Schema`] as Schema | undefined;
  const factory = module?.[`${camel(name)}Schema`] as ((...schemas: (Schema | undefined)[]) => Schema) | undefined;
  return given.includes(undefined) ? undefined : factory?.(...given);
};

const plain = (loaded: LoadedModules, value: ValueModel): unknown => plainOf(value, (decimal) => loaded.rt.Decimal.of(decimal));

const issuesOf = (loaded: LoadedModules, type: TypeModel, value: ValueModel): Runtime.RuleIssue[] | undefined => {
  const schema = schemaOf(loaded, type);
  if (schema === undefined) return undefined;
  const parsed = loaded.rt.parse(schema, plain(loaded, value));
  return parsed.ok ? [] : parsed.issues;
};

const checkerOf =
  (loaded: LoadedModules): Checker =>
  (type, value) =>
    issuesOf(loaded, type, value)?.map(({ rule, path }) => ({ rule, path }));

const writtenChecksOf =
  (loaded: LoadedModules): Checker =>
  (type, value) =>
    issuesOf(loaded, type, value)?.flatMap(({ rule, path, unwritten }) => (unwritten === undefined ? [{ rule, path }] : []));

const isCheck = (models: DomainModel[], operation: OperationModel): boolean => models.some((model) => Object.values(model.rules).some((rule) => rule.check === operation.urn));

const isCondition = (models: DomainModel[], operation: OperationModel): boolean => models.some((model) => Object.values(model.operations).some((other) => conditionsOf(other).includes(operation.urn)));

const ANSWERS = ["true", "false"];

class ExactNumber {
  readonly digits: string;
  constructor(digits: string) {
    this.digits = digits;
  }
}

const EXACT: ScalarTag = {
  tag: "tag:yaml.org,2002:float",
  default: true,
  identify: (value) => value instanceof ExactNumber,
  resolve: (text) => text,
  stringify: ({ value }) => (value as ExactNumber).digits,
};

const yamlText = (value: ValueModel): string => stringify(plainOf(value, (decimal) => new ExactNumber(decimal)), { customTags: (tags) => [EXACT, ...tags] }).trimEnd();

const docString = (text: string): string[] => ['      """', ...(text === "" ? [] : text.split("\n").map((line) => `      ${line}`)), '      """'];

interface StateInput {
  state: string;
  input: ValueModel | undefined;
}

interface StubInput {
  given?: ValueModel;
  example?: string[];
  states?: { output: string; inputs: StateInput[] };
  reached?: Map<string, ValueModel>;
}

const inputIssuesOf = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel, type: TypeModel, value: ValueModel): Runtime.RuleIssue[] | undefined => {
  const issues = issuesOf(loaded, type, value);
  if (operation.rules.length === 0 || issues === undefined || issues.length > 0) return issues;
  const pick = loaded.modules.get(model.contract.domain)?.[outputNameFunction(name)] as (input: unknown) => unknown;
  try {
    pick(plain(loaded, value));
    return [];
  } catch (error) {
    return error instanceof loaded.rt.Failure ? error.issues : [];
  }
};

const noteUnchecked = (issues: Runtime.RuleIssue[]): string[] => [...new Set(issues.map(({ rule }) => rule))].map((rule) => `  The build did not check this rule, because its check is not written yet: ${rule}`);

const pickedOf = (loaded: LoadedModules, model: DomainModel, name: string, value: ValueModel): unknown => {
  const pick = loaded.modules.get(model.contract.domain)?.[outputNameFunction(name)];
  if (typeof pick !== "function") return undefined;
  try {
    return (pick as (input: unknown) => unknown)(plain(loaded, value));
  } catch {
    return undefined;
  }
};

const answerOf = (loaded: LoadedModules, model: DomainModel, name: string, condition: boolean, value: ValueModel): string | undefined => {
  if (!condition) {
    const picked = pickedOf(loaded, model, name, value);
    return picked === undefined ? undefined : String(picked);
  }
  try {
    return String((loaded.modules.get(model.contract.domain)?.[functionName(name)] as (input: unknown) => unknown)(plain(loaded, value)));
  } catch {
    return undefined;
  }
};

const RANDOM_INPUTS = 100;

const triedInputs = function* (loaded: LoadedModules, models: Map<string, DomainModel>, model: DomainModel, name: string, type: TypeModel, checker: Checker): Generator<ValueModel> {
  yield* inputsOf(models, type, checker);
  yield* propertyInputsOf(models, type, checker, seeded(`${model.contract.urn}#${name}`), RANDOM_INPUTS).inputs;
};

const reachedFor = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel, condition: boolean): Map<string, ValueModel> => {
  const reached = new Map<string, ValueModel>();
  const wanted = condition ? ANSWERS : operation.outputs.map((output) => output.name);
  if (!condition && conditionsOf(operation).length === 0) return reached;
  const type = filledType(operation.input, operation.typeParameters);
  let written = false;
  for (const value of triedInputs(loaded, loaded.models, model, name, type, checkerOf(loaded))) {
    tick();
    if (inputIssuesOf(loaded, model, name, operation, type, value)?.length !== 0) continue;
    const answer = answerOf(loaded, model, name, condition, value);
    if (answer === undefined && !written) return reached;
    written = true;
    if (answer !== undefined && wanted.includes(answer) && !reached.has(answer)) reached.set(answer, value);
    if (reached.size === wanted.length) break;
  }
  return new Map(wanted.flatMap((answer) => [...reached].filter(([each]) => each === answer)));
};

const changedOutputOf = (models: ReadonlyMap<string, DomainModel>, model: DomainModel, operation: OperationModel) => {
  for (const output of operation.outputs) {
    const states = stateChangesOf(models, model, operation, output.value).filter(({ before }) => before.from !== "among").flatMap(({ lifecycle }) => transitionsIn(lifecycle, operation.urn).flatMap(({ from }) => from.map((state) => ({ lifecycle, state }))));
    if (states.length > 0) return { output: output.name, states };
  }
  return undefined;
};

const statesFor = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel): StubInput => {
  const changed = changedOutputOf(loaded.models, model, operation);
  if (changed === undefined) return {};
  const type = filledType(operation.input, operation.typeParameters);
  const unchecked: Runtime.RuleIssue[] = [];
  const missed: string[] = [];
  const inputs = changed.states.map(({ lifecycle, state }): StateInput => {
    let first: { value: ValueModel; issues: Runtime.RuleIssue[] } | undefined;
    let other: string | undefined;
    for (const value of triedInputs(loaded, pinnedModels(loaded.models, lifecycle, state), model, `${name} ${state}`, type, writtenChecksOf(loaded))) {
      tick();
      const issues = inputIssuesOf(loaded, model, name, operation, type, value);
      if (issues?.every(({ unwritten }) => unwritten !== undefined) !== true) continue;
      const picked = conditionsOf(operation).length === 0 ? changed.output : answerOf(loaded, model, name, false, value);
      if (picked === changed.output || picked === undefined) {
        first = { value, issues };
        break;
      }
      other = picked;
    }
    if (first === undefined && other !== undefined) missed.push(`  The build found no input from ${state} that the code gives ${changed.output} for. For each one that it tried, the code gives ${other}`);
    unchecked.push(...(first?.issues ?? []));
    return { state, input: first?.value };
  });
  return { example: [...noteUnchecked(unchecked), ...missed], states: { output: changed.output, inputs } };
};

const inputFor = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel, condition: boolean): StubInput => {
  const type = filledType(operation.input, operation.typeParameters);
  const issuesFor = (value: ValueModel): Runtime.RuleIssue[] | undefined => inputIssuesOf(loaded, model, name, operation, type, value);
  const find = (checker: Checker, ignored: (issue: Runtime.RuleIssue) => boolean): ValueModel | undefined =>
    inputsOf(loaded.models, type, checker).find((value) => {
      tick();
      return issuesFor(value)?.every(ignored) === true;
    });
  const valid = find(checkerOf(loaded), () => false);
  if (valid !== undefined && !condition && conditionsOf(operation).length === 0) return { given: valid };
  const shown = valid ?? find(writtenChecksOf(loaded), ({ unwritten }) => unwritten !== undefined);
  if (shown === undefined) {
    const [first] = inputsOf(loaded.models, type, () => []);
    const broken = first === undefined ? [] : [...new Set((issuesFor(first) ?? []).map(({ rule }) => rule))];
    return { example: broken.length === 0 ? ["  The build found no input, because it could make no value of the input type"] : ["  The build found no input, because each value that it made breaks a rule, such as:", ...broken.map((rule) => `  ${rule}`)] };
  }
  return { example: [`  Example input: ${written(plain(loaded, shown))}`, ...noteUnchecked(issuesFor(shown) ?? [])] };
};

const stubInputFor = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel, condition: boolean): StubInput => {
  const { example = [], ...input } = inputFor(loaded, model, name, operation, condition);
  const { example: notes = [], ...changed } = statesFor(loaded, model, name, operation);
  const reached = reachedFor(loaded, model, name, operation, condition);
  const answers = [...reached].filter(([answer]) => condition || operation.outputs.some((output) => output.name === answer && output.value === undefined));
  const told = answers.length === 0 ? [] : [FROM_CODE, ...answers.map(([answer, value]) => `  ${answer}: ${written(plain(loaded, value))}`)];
  return { ...input, ...changed, reached, example: [...new Set([...(told.length === 0 ? example : []), ...told, ...notes])] };
};

const FROM_CODE = "  Inputs for the scenarios below. The code picked them, so check each answer against the contract before you use one:";

const stubOf = (name: string, operation: OperationModel, condition: boolean, { given, example = [], states, reached }: StubInput): string => {
  const scenario = (answer: string, output: string, value: string | undefined, input = given): string[] => {
    return [
      "",
      `  Scenario: ${name} gives ${answer}`,
      `    When I run "${operation.urn}" with:`,
      ...docString(input === undefined ? "" : yamlText(input)),
      ...(value === undefined ? [`    Then the output is "${output}"`] : [`    Then the output is "${output}":`, ...docString(value)]),
    ];
  };
  const scenarios = operation.outputs.flatMap(({ name: output, value }) => (output === states?.output ? states.inputs.flatMap(({ state, input }) => scenario(`${output} from ${state}`, output, "", input)) : condition ? ANSWERS.flatMap((answer) => scenario(answer, output, answer)) : value === undefined ? scenario(output, output, undefined) : scenario(output, output, "", given ?? reached?.get(output))));
  return [`Feature: ${name}`, `  ${operation.description}`, `  ${operation.intent}`, ...example, ...scenarios, ""].join("\n");
};

const NO_REFUSED = "  The build found no value that this rule refuses, because ";

const whyNoRefused = (loaded: LoadedModules, type: TypeModel, rule: RuleModel, tried: string, issuesFor: (value: ValueModel) => Runtime.RuleIssue[] | undefined): string => {
  const made = inputsOf(loaded.models, type, writtenChecksOf(loaded));
  if (made.length === 0) return `${NO_REFUSED}it could make no value of the type`;
  const isUnwritten = made.some((value) => issuesFor(value)?.some((issue) => issue.rule === rule.urn && issue.unwritten !== undefined));
  if (isUnwritten) return `${NO_REFUSED}its check ${partName(rule.check).name} is not written yet. Write it, delete this file and run generate scenario-stubs again`;
  return `${NO_REFUSED}its check gives true for each ${tried} that the build made. Write ${tried === "input" ? "an input" : "a value"} that breaks the rule`;
};

interface RuleStub {
  why?: string;
  when: string;
  input: ValueModel | undefined;
  then: string[];
}

const refusedInput = (loaded: LoadedModules, models: Map<string, DomainModel>, model: DomainModel, name: string, operation: OperationModel, rule: RuleModel): ValueModel | undefined => {
  const pick = loaded.modules.get(model.contract.domain)?.[outputNameFunction(name)];
  if (typeof pick !== "function") return undefined;
  const schema = schemaOf(loaded, operation.input);
  return inputsOf(models, operation.input, checkerOf(loaded)).find((value) => {
    tick();
    const parsed = schema === undefined ? undefined : loaded.rt.parse(schema, plain(loaded, value));
    if (parsed?.ok === false) return false;
    try {
      (pick as (input: unknown) => unknown)(parsed === undefined ? plain(loaded, value) : parsed.value);
      return false;
    } catch (error) {
      return error instanceof loaded.rt.Failure && error.issues.some((issue) => issue.rule === rule.urn && issue.unwritten === undefined);
    }
  });
};

const ruleStubOf = (loaded: LoadedModules | undefined, models: Map<string, DomainModel>, model: DomainModel, operation: OperationModel, rule: RuleModel): RuleStub => {
  const uses = (part: { rules: { rule: string }[] }): boolean => rule.severity === "error" && part.rules.some((use) => use.rule === rule.urn);
  const definition = Object.values(model.definitions).find((each) => Object.keys(each.typeParameters).length === 0 && uses(each));
  if (definition !== undefined) {
    const type: TypeModel = { ref: definition.urn, arguments: {} };
    const edges = loaded === undefined ? [] : edgesOf(models, type, checkerOf(loaded));
    const input = edges.find((edge) => edge.rule === rule.urn && edge.path.length === 0)?.refused;
    return { ...(loaded === undefined || input !== undefined ? {} : { why: whyNoRefused(loaded, type, rule, "value", (value) => issuesOf(loaded, type, value)) }), when: `check a "${definition.urn}"`, input, then: [`    Then the value is refused by "${rule.urn}"`] };
  }
  const [used] = Object.entries(model.operations).filter(([, each]) => uses(each));
  if (used !== undefined) {
    const [usedName, usedOperation] = used;
    const type = filledType(usedOperation.input, usedOperation.typeParameters);
    const input = loaded === undefined ? undefined : refusedInput(loaded, models, model, usedName, usedOperation, rule);
    return { ...(loaded === undefined || input !== undefined ? {} : { why: whyNoRefused(loaded, type, rule, "input", (value) => inputIssuesOf(loaded, model, usedName, usedOperation, type, value)) }), when: `run "${usedOperation.urn}"`, input, then: [`    Then the input is refused by "${rule.urn}"`] };
  }
  return { when: `run "${operation.urn}"`, input: undefined, then: [`    Then the output is "${operation.outputs[0]?.name ?? "result"}":`, ...docString("false")] };
};

const ruleStubText = (name: string, ruleName: string, rule: RuleModel, stub: RuleStub): string =>
  [`Feature: ${name}`, `  ${rule.description}`, `  ${rule.intent}`, ...(stub.why === undefined ? [] : [stub.why]), "", `  Scenario: ${ruleName} refuses a value`, `    When I ${stub.when} with:`, ...docString(stub.input === undefined ? "" : yamlText(stub.input)), ...stub.then, ""].join("\n");

export interface StubPlace {
  model: DomainModel;
  name: string;
  operation: OperationModel;
  folder: string;
  path: string;
}

interface OperationPlace extends StubPlace {
  file: string;
  condition: boolean;
}

interface RulePlace extends StubPlace {
  file: string;
  ruleName: string;
  rule: RuleModel;
}

export interface MissingStubs {
  set: DomainModel[];
  operations: OperationPlace[];
  rules: RulePlace[];
}

export interface StubFile {
  folder: string;
  path: string;
  text: string;
}

export const stubFolder = (file: string, out: string): string => join(out, `${basename(file, ".contract.yaml")}.features`);

export const missingStubs = (models: Record<string, DomainModel>, out: string, present: ReadonlyMap<string, string>): MissingStubs => {
  const built = Object.entries(models);
  const set = [...built.map(([, model]) => model), coreModel()];
  const operations = built.flatMap(([file, model]) =>
    Object.entries(model.operations).flatMap(([name, operation]) => {
      const folder = stubFolder(file, out);
      const path = join(folder, `${name}.feature`);
      const condition = isCondition(set, operation);
      return (isCheck(set, operation) && !condition) || present.has(path) ? [] : [{ file, model, name, operation, condition, folder, path }];
    }),
  );
  const rules = built.flatMap(([file, model]) => {
    const folder = stubFolder(file, out);
    const texts = [...present].flatMap(([path, text]) => (dirname(path) === folder ? [text] : []));
    return Object.entries(model.rules).flatMap(([ruleName, rule]) => {
      const { contract, name } = partName(rule.check);
      const operation = model.operations[name];
      const path = join(folder, `${name}.feature`);
      if (contract !== model.contract.urn || operation === undefined || isCondition(set, operation) || present.has(path) || texts.some((text) => text.includes(`refused by "${rule.urn}"`))) return [];
      return [{ file, model, name, ruleName, rule, operation, folder, path }];
    });
  });
  return { set, operations, rules };
};

const outOfTime = (place: string, slowest: string | undefined): string[] => problemLines(place, { ...problem(0, inputsInTimeRule), ...slowTold(slowest), severity: "warning" });

export const stubFiles = ({ set, operations, rules }: MissingStubs, built: BuiltModules | undefined, startLimit: () => TimeLimit): { files: StubFile[]; lines: string[] } => {
  const models = new Map(set.map((model) => [model.contract.urn, model]));
  const loaded = built === undefined ? undefined : { ...built, models };
  const files = new Map<string, StubFile>();
  const lines: string[] = [];
  for (const { file, model, name, operation, condition, folder, path } of operations) {
    const inputs = loaded === undefined ? undefined : within(startLimit(), () => stubInputFor(loaded, model, name, operation, condition), (slowest) => lines.push(...outOfTime(`${file}#/operations/${name}`, slowest)));
    files.set(path, { folder, path, text: stubOf(name, operation, condition, inputs?.made ?? {}) });
  }
  for (const { file, model, name, ruleName, rule, operation, folder, path } of rules) {
    if (files.has(path)) continue;
    const found = loaded === undefined ? undefined : within(startLimit(), () => ruleStubOf(loaded, models, model, operation, rule), (slowest) => lines.push(...outOfTime(`${file}#/rules/${ruleName}`, slowest)));
    files.set(path, { folder, path, text: ruleStubText(name, ruleName, rule, found?.made ?? ruleStubOf(undefined, models, model, operation, rule)) });
  }
  return { files: [...files.values()], lines };
};
