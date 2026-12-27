import { basename, dirname, join } from "node:path";
import { type ScalarTag, stringify } from "yaml";
import { problemLines } from "../contract/problem-lines.ts";
import { inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, outputNameFunction, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, edgesOf, filledType, inputsOf, plainOf } from "../value-generator/value-generator.ts";
import { conditionsOf, type DomainModel, type OperationModel, type RuleModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { pinnedModels, stateChangesOf, transitionsIn } from "../model/state-changes.ts";
import { tick, type TimeLimit, within } from "../value-generator/budget.ts";
import { written } from "./difference.ts";
import type { GeneratedModule } from "./judge.ts";
import { problem } from "./read.ts";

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

const changedOutputOf = (models: ReadonlyMap<string, DomainModel>, model: DomainModel, operation: OperationModel) => {
  for (const output of operation.outputs) {
    const states = stateChangesOf(models, model, operation, output.value).flatMap(({ lifecycle }) => transitionsIn(lifecycle, operation.urn).flatMap(({ from }) => from.map((state) => ({ lifecycle, state }))));
    if (states.length > 0) return { output: output.name, states };
  }
  return undefined;
};

const statesFor = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel): StubInput => {
  const changed = changedOutputOf(loaded.models, model, operation);
  if (changed === undefined) return {};
  const type = filledType(operation.input, operation.typeParameters);
  const unchecked: Runtime.RuleIssue[] = [];
  const inputs = changed.states.map(({ lifecycle, state }): StateInput => {
    const usable = inputsOf(pinnedModels(loaded.models, lifecycle, state), type, writtenChecksOf(loaded)).flatMap((value) => {
      tick();
      const issues = inputIssuesOf(loaded, model, name, operation, type, value);
      return issues?.every(({ unwritten }) => unwritten !== undefined) === true ? [{ value, issues }] : [];
    });
    const best = usable.find(({ value }) => pickedOf(loaded, model, name, value) === changed.output) ?? usable[0];
    unchecked.push(...(best?.issues ?? []));
    return { state, input: best?.value };
  });
  return { example: noteUnchecked(unchecked), states: { output: changed.output, inputs } };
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
  return { ...input, ...changed, example: [...new Set([...example, ...notes])] };
};

const stubOf = (name: string, operation: OperationModel, condition: boolean, { given, example = [], states }: StubInput): string => {
  const scenario = (answer: string, output: string, value: string | undefined, input = given): string[] => {
    return [
      "",
      `  Scenario: ${name} gives ${answer}`,
      `    When I run "${operation.urn}" with:`,
      ...docString(input === undefined ? "" : yamlText(input)),
      ...(value === undefined ? [`    Then the output is "${output}"`] : [`    Then the output is "${output}":`, ...docString(value)]),
    ];
  };
  const scenarios = operation.outputs.flatMap(({ name: output, value }) => (output === states?.output ? states.inputs.flatMap(({ state, input }) => scenario(`${output} from ${state}`, output, "", input)) : condition ? ANSWERS.flatMap((answer) => scenario(answer, output, answer)) : scenario(output, output, value === undefined ? undefined : "")));
  return [`Feature: ${name}`, `  ${operation.description}`, `  ${operation.intent}`, ...example, ...scenarios, ""].join("\n");
};

const NO_REFUSED = "  The build found no value that this rule refuses, because its check is not written yet or takes each generated value";

interface RuleStub {
  searched: boolean;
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
    const edges = loaded === undefined ? [] : edgesOf(models, { ref: definition.urn, arguments: {} }, checkerOf(loaded));
    return { searched: loaded !== undefined, when: `check a "${definition.urn}"`, input: edges.find((edge) => edge.rule === rule.urn && edge.path.length === 0)?.refused, then: [`    Then the value is refused by "${rule.urn}"`] };
  }
  const [used] = Object.entries(model.operations).filter(([, each]) => uses(each));
  if (used !== undefined) {
    return { searched: loaded !== undefined, when: `run "${used[1].urn}"`, input: loaded === undefined ? undefined : refusedInput(loaded, models, model, used[0], used[1], rule), then: [`    Then the input is refused by "${rule.urn}"`] };
  }
  return { searched: false, when: `run "${operation.urn}"`, input: undefined, then: [`    Then the output is "${operation.outputs[0]?.name ?? "result"}":`, ...docString("false")] };
};

const ruleStubText = (name: string, ruleName: string, rule: RuleModel, stub: RuleStub): string =>
  [`Feature: ${name}`, `  ${rule.description}`, `  ${rule.intent}`, ...(stub.searched && stub.input === undefined ? [NO_REFUSED] : []), "", `  Scenario: ${ruleName} refuses a value`, `    When I ${stub.when} with:`, ...docString(stub.input === undefined ? "" : yamlText(stub.input)), ...stub.then, ""].join("\n");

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

const outOfTime = (place: string): string[] => problemLines(place, { ...problem(0, inputsInTimeRule), severity: "warning" });

export const stubFiles = ({ set, operations, rules }: MissingStubs, built: BuiltModules | undefined, startLimit: () => TimeLimit): { files: StubFile[]; lines: string[] } => {
  const models = new Map(set.map((model) => [model.contract.urn, model]));
  const loaded = built === undefined ? undefined : { ...built, models };
  const files = new Map<string, StubFile>();
  const lines: string[] = [];
  for (const { file, model, name, operation, condition, folder, path } of operations) {
    const inputs = loaded === undefined ? undefined : within(startLimit(), () => stubInputFor(loaded, model, name, operation, condition));
    if (inputs === undefined && loaded !== undefined) lines.push(...outOfTime(`${file}#/operations/${name}`));
    files.set(path, { folder, path, text: stubOf(name, operation, condition, inputs?.made ?? {}) });
  }
  for (const { file, model, name, ruleName, rule, operation, folder, path } of rules) {
    if (files.has(path)) continue;
    const found = loaded === undefined ? undefined : within(startLimit(), () => ruleStubOf(loaded, models, model, operation, rule));
    if (found === undefined && loaded !== undefined) lines.push(...outOfTime(`${file}#/rules/${ruleName}`));
    files.set(path, { folder, path, text: ruleStubText(name, ruleName, rule, found?.made ?? ruleStubOf(undefined, models, model, operation, rule)) });
  }
  return { files: [...files.values()], lines };
};
