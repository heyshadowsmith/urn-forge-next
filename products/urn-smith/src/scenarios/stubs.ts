import { basename, dirname, join } from "node:path";
import { type ScalarTag, stringify } from "yaml";
import { ruleLines } from "../contract/problem-lines.ts";
import { inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { functionName, outputNameFunction } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, edgesOf, inputsOf, inputTypeOf, plainOf, propertyInputsOf, seeded } from "../value-generator/value-generator.ts";
import { conditionsOf, type DomainModel, type OperationModel, type RuleModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { byUrnOf, type Models } from "../model/find.ts";
import { partName } from "../model/parts.ts";
import { pinnedModels, stateChangesOf, transitionsIn } from "../model/state-changes.ts";
import { tick, type TimeLimit, within } from "../value-generator/budget.ts";
import { written } from "./difference.ts";
import { answerOf, type Call, refusalsOf } from "./finished-app.ts";
import { type GeneratedModule, plainValue, schemaIn } from "./judge.ts";
import { slowTold } from "./slow.ts";

export interface BuiltModules {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
}

interface LoadedModules extends BuiltModules {
  models: Models;
}

const issuesOf = (loaded: LoadedModules, type: TypeModel, value: ValueModel): Runtime.RuleIssue[] | undefined => {
  const schema = schemaIn(loaded, loaded.models, type);
  if (schema === undefined) return undefined;
  const parsed = loaded.rt.parse(schema, plainValue(loaded, value));
  return parsed.ok ? [] : parsed.issues;
};

const isWritten = ({ unwritten }: Runtime.RuleIssue): boolean => unwritten === undefined;

const checkerOf =
  (loaded: LoadedModules, counts: (issue: Runtime.RuleIssue) => boolean = () => true): Checker =>
  (type, value) =>
    issuesOf(loaded, type, value)?.filter(counts).map(({ rule, path }) => ({ rule, path }));

const rulesOf = (issues: Runtime.RuleIssue[] = []): string[] => [...new Set(issues.map(({ rule }) => rule))];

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

const yamlText = (value: ValueModel | undefined): string => (value === undefined ? "" : stringify(plainOf(value, (decimal) => new ExactNumber(decimal)), { customTags: (tags) => [EXACT, ...tags] }).trimEnd());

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

interface Target {
  loaded: LoadedModules;
  model: DomainModel;
  name: string;
  operation: OperationModel;
  type: TypeModel;
}

const targetOf = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel): Target => ({ loaded, model, name, operation, type: inputTypeOf(operation) });

const functionOf = ({ loaded, model }: Target, name: string): Call | undefined => loaded.modules.get(model.contract.domain)?.[name] as Call | undefined;

const inputIssuesOf = (target: Target, value: ValueModel): Runtime.RuleIssue[] | undefined => {
  const { loaded, operation, type } = target;
  const issues = issuesOf(loaded, type, value);
  if (operation.rules.length === 0 || issues === undefined || issues.length > 0) return issues;
  const answer = answerOf(() => functionOf(target, outputNameFunction(target.name))?.(plainValue(loaded, value)));
  return "error" in answer ? [...refusalsOf(loaded, answer.error)] : [];
};

const noteUnchecked = (issues: Runtime.RuleIssue[] | undefined): string[] => rulesOf(issues).map((rule) => `  The build did not check this rule, because its check is not written yet: ${rule}`);

const answerTo = (target: Target, condition: boolean, value: ValueModel): string | undefined => {
  const answer = answerOf(() => functionOf(target, (condition ? functionName : outputNameFunction)(target.name))?.(plainValue(target.loaded, value)));
  return "error" in answer || answer.value === undefined ? undefined : String(answer.value);
};

const RANDOM_INPUTS = 100;

const triedInputs = function* ({ model, type }: Target, models: Models, name: string, checker: Checker): Generator<ValueModel> {
  yield* inputsOf(models, type, checker);
  yield* propertyInputsOf(models, type, checker, seeded(`${model.contract.urn}#${name}`), RANDOM_INPUTS).inputs;
};

const reachedFor = (target: Target, condition: boolean): Map<string, ValueModel> => {
  const { loaded, name, operation } = target;
  const reached = new Map<string, ValueModel>();
  const wanted = condition ? ANSWERS : operation.outputs.map((output) => output.name);
  if (!condition && conditionsOf(operation).length === 0) return reached;
  let written = false;
  for (const value of triedInputs(target, loaded.models, name, checkerOf(loaded))) {
    tick();
    if (inputIssuesOf(target, value)?.length !== 0) continue;
    const answer = answerTo(target, condition, value);
    if (answer === undefined && !written) return reached;
    written = true;
    if (answer !== undefined && wanted.includes(answer) && !reached.has(answer)) reached.set(answer, value);
    if (reached.size === wanted.length) break;
  }
  return new Map(wanted.flatMap((answer) => [...reached].filter(([each]) => each === answer)));
};

const changedOutputOf = (models: Models, model: DomainModel, operation: OperationModel) => {
  for (const output of operation.outputs) {
    const states = stateChangesOf(models, model, operation, output.value).filter(({ before }) => before.from !== "among").flatMap(({ lifecycle }) => transitionsIn(lifecycle, operation.urn).flatMap(({ from }) => from.map((state) => ({ lifecycle, state }))));
    if (states.length > 0) return { output: output.name, states };
  }
  return undefined;
};

const statesFor = (target: Target): StubInput => {
  const { loaded, model, name, operation } = target;
  const changed = changedOutputOf(loaded.models, model, operation);
  if (changed === undefined) return {};
  const unchecked: Runtime.RuleIssue[] = [];
  const missed: string[] = [];
  const inputs = changed.states.map(({ lifecycle, state }): StateInput => {
    let other: string | undefined;
    for (const value of triedInputs(target, pinnedModels(loaded.models, lifecycle, state), `${name} ${state}`, checkerOf(loaded, isWritten))) {
      tick();
      const issues = inputIssuesOf(target, value);
      if (issues === undefined || issues.some(isWritten)) continue;
      const picked = conditionsOf(operation).length === 0 ? changed.output : answerTo(target, false, value);
      if (picked === changed.output || picked === undefined) {
        unchecked.push(...issues);
        return { state, input: value };
      }
      other = picked;
    }
    if (other !== undefined) missed.push(`  The build found no input from ${state} that the code gives ${changed.output} for. For each one that it tried, the code gives ${other}`);
    return { state, input: undefined };
  });
  return { example: [...noteUnchecked(unchecked), ...missed], states: { output: changed.output, inputs } };
};

const inputFor = (target: Target, condition: boolean): StubInput => {
  const { loaded, operation, type } = target;
  const find = (checker: Checker, ignored: (issue: Runtime.RuleIssue) => boolean): ValueModel | undefined =>
    inputsOf(loaded.models, type, checker).find((value) => {
      tick();
      return inputIssuesOf(target, value)?.every(ignored) === true;
    });
  const valid = find(checkerOf(loaded), () => false);
  if (valid !== undefined && !condition && conditionsOf(operation).length === 0) return { given: valid };
  const shown = valid ?? find(checkerOf(loaded, isWritten), (issue) => !isWritten(issue));
  if (shown !== undefined) return { example: [`  Example input: ${written(plainValue(loaded, shown))}`, ...noteUnchecked(inputIssuesOf(target, shown))] };
  const [first] = inputsOf(loaded.models, type, () => []);
  const broken = first === undefined ? [] : rulesOf(inputIssuesOf(target, first));
  return { example: broken.length === 0 ? ["  The build found no input, because it could make no value of the input type"] : ["  The build found no input, because each value that it made breaks a rule, such as:", ...broken.map((rule) => `  ${rule}`)] };
};

const stubInputFor = (target: Target, condition: boolean): StubInput => {
  const { example = [], ...input } = inputFor(target, condition);
  const { example: notes = [], ...changed } = statesFor(target);
  const reached = reachedFor(target, condition);
  const answers = [...reached].filter(([answer]) => condition || target.operation.outputs.some((output) => output.name === answer && output.value === undefined));
  const told = answers.length === 0 ? [] : [FROM_CODE, ...answers.map(([answer, value]) => `  ${answer}: ${written(plainValue(target.loaded, value))}`)];
  return { ...input, ...changed, reached, example: [...new Set([...(told.length === 0 ? example : []), ...told, ...notes])] };
};

const FROM_CODE = "  Inputs for the scenarios below. The code picked them, so check each answer against the contract before you use one:";

const stubOf = (name: string, operation: OperationModel, condition: boolean, { given, example = [], states, reached }: StubInput): string => {
  const scenario = (answer: string, output: string, value: string | undefined, input = given): string[] => [
    "",
    `  Scenario: ${name} gives ${answer}`,
    `    When I run "${operation.urn}" with:`,
    ...docString(yamlText(input)),
    ...(value === undefined ? [`    Then the output is "${output}"`] : [`    Then the output is "${output}":`, ...docString(value)]),
  ];
  const scenarios = operation.outputs.flatMap(({ name: output, value }) => {
    if (output === states?.output) return states.inputs.flatMap(({ state, input }) => scenario(`${output} from ${state}`, output, "", input));
    if (condition) return ANSWERS.flatMap((answer) => scenario(answer, output, answer));
    return value === undefined ? scenario(output, output, undefined) : scenario(output, output, "", given ?? reached?.get(output));
  });
  return [`Feature: ${name}`, `  ${operation.description}`, `  ${operation.intent}`, ...example, ...scenarios, ""].join("\n");
};

const NO_REFUSED = "  The build found no value that this rule refuses, because ";

const whyNoRefused = (loaded: LoadedModules, type: TypeModel, rule: RuleModel, tried: string, issuesFor: (value: ValueModel) => Runtime.RuleIssue[] | undefined): string => {
  const made = inputsOf(loaded.models, type, checkerOf(loaded, isWritten));
  if (made.length === 0) return `${NO_REFUSED}it could make no value of the type`;
  const isUnwritten = made.some((value) => issuesFor(value)?.some((issue) => issue.rule === rule.urn && !isWritten(issue)));
  if (isUnwritten) return `${NO_REFUSED}its check ${partName(rule.check).name} is not written yet. Write it, delete this file and run generate scenario-stubs again`;
  return `${NO_REFUSED}its check gives true for each ${tried} that the build made. Write ${tried === "input" ? "an input" : "a value"} that breaks the rule`;
};

interface RuleStub {
  why?: string;
  when: string;
  input: ValueModel | undefined;
  then: string[];
}

const refusedInput = (target: Target, rule: RuleModel): ValueModel | undefined => {
  const { loaded, operation } = target;
  const pick = functionOf(target, outputNameFunction(target.name));
  if (pick === undefined) return undefined;
  const schema = schemaIn(loaded, loaded.models, operation.input);
  return inputsOf(loaded.models, operation.input, checkerOf(loaded)).find((value) => {
    tick();
    const parsed = schema === undefined ? { ok: true as const, value: plainValue(loaded, value) } : loaded.rt.parse(schema, plainValue(loaded, value));
    const answer = parsed.ok ? answerOf(() => pick(parsed.value)) : undefined;
    return answer !== undefined && "error" in answer && refusalsOf(loaded, answer.error).some((issue) => issue.rule === rule.urn && isWritten(issue));
  });
};

const ruleStubOf = (loaded: LoadedModules | undefined, model: DomainModel, operation: OperationModel, rule: RuleModel): RuleStub => {
  const uses = (part: { rules: { rule: string }[] }): boolean => rule.severity === "error" && part.rules.some((use) => use.rule === rule.urn);
  const definition = Object.values(model.definitions).find((each) => Object.keys(each.typeParameters).length === 0 && uses(each));
  if (definition !== undefined) {
    const type: TypeModel = { ref: definition.urn, arguments: {} };
    const edges = loaded === undefined ? [] : edgesOf(loaded.models, type, checkerOf(loaded));
    const input = edges.find((edge) => edge.rule === rule.urn && edge.path.length === 0)?.refused;
    return { ...(loaded === undefined || input !== undefined ? {} : { why: whyNoRefused(loaded, type, rule, "value", (value) => issuesOf(loaded, type, value)) }), when: `check a "${definition.urn}"`, input, then: [`    Then the value is refused by "${rule.urn}"`] };
  }
  const used = Object.entries(model.operations).find(([, each]) => uses(each));
  if (used === undefined) return { when: `run "${operation.urn}"`, input: undefined, then: [`    Then the output is "${operation.outputs[0]?.name ?? "result"}":`, ...docString("false")] };
  const target = loaded === undefined ? undefined : targetOf(loaded, model, ...used);
  const input = target === undefined ? undefined : refusedInput(target, rule);
  return { ...(target === undefined || input !== undefined ? {} : { why: whyNoRefused(target.loaded, target.type, rule, "input", (value) => inputIssuesOf(target, value)) }), when: `run "${used[1].urn}"`, input, then: [`    Then the input is refused by "${rule.urn}"`] };
};

const ruleStubText = (name: string, ruleName: string, rule: RuleModel, stub: RuleStub): string =>
  [`Feature: ${name}`, `  ${rule.description}`, `  ${rule.intent}`, ...(stub.why === undefined ? [] : [stub.why]), "", `  Scenario: ${ruleName} refuses a value`, `    When I ${stub.when} with:`, ...docString(yamlText(stub.input)), ...stub.then, ""].join("\n");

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

const outOfTime = (place: string, slowest: string | undefined): string[] => ruleLines(place, inputsInTimeRule, { ...slowTold(slowest), severity: "warning" });

export const stubFiles = ({ set, operations, rules }: MissingStubs, built: BuiltModules | undefined, startLimit: () => TimeLimit): { files: StubFile[]; lines: string[] } => {
  const loaded = built === undefined ? undefined : { ...built, models: byUrnOf(set) };
  const files = new Map<string, StubFile>();
  const lines: string[] = [];
  for (const { file, model, name, operation, condition, folder, path } of operations) {
    const inputs = loaded === undefined ? undefined : within(startLimit(), () => stubInputFor(targetOf(loaded, model, name, operation), condition), (slowest) => lines.push(...outOfTime(`${file}#/operations/${name}`, slowest)));
    files.set(path, { folder, path, text: stubOf(name, operation, condition, inputs?.made ?? {}) });
  }
  for (const { file, model, name, ruleName, rule, operation, folder, path } of rules) {
    if (files.has(path)) continue;
    const found = loaded === undefined ? undefined : within(startLimit(), () => ruleStubOf(loaded, model, operation, rule), (slowest) => lines.push(...outOfTime(`${file}#/rules/${ruleName}`, slowest)));
    files.set(path, { folder, path, text: ruleStubText(name, ruleName, rule, found?.made ?? ruleStubOf(undefined, model, operation, rule)) });
  }
  return { files: [...files.values()], lines };
};
