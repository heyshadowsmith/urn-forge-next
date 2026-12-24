import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { type ScalarTag, stringify } from "yaml";
import { type ContractFile, problemLines } from "../contract/check-set.ts";
import { builtFilesLoadRule, inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, outputNameFunction, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, edgesOf, filledType, inputsOf, plainOf } from "../value-generator/value-generator.ts";
import { conditionsOf, type DomainModel, type OperationModel, type RuleModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
import { INPUT_BUDGET, tick, within } from "../value-generator/budget.ts";
import { written } from "./difference.ts";
import { causeLine, problem } from "./read.ts";
import type { GeneratedModule } from "./sandbox.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

interface LoadedModules {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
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

interface StubInput {
  given?: ValueModel;
  example?: string[];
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
  const unchecked = new Set((issuesFor(shown) ?? []).map(({ rule }) => rule));
  return { example: [`  Example input: ${written(plain(loaded, shown))}`, ...[...unchecked].map((rule) => `  The build did not check this rule, because its check is not written yet: ${rule}`)] };
};

const stubOf = (name: string, operation: OperationModel, condition: boolean, { given, example = [] }: StubInput): string => {
  const scenario = (answer: string, output: string, value: string | undefined): string[] => {
    return [
      "",
      `  Scenario: ${name} gives ${answer}`,
      `    When I run "${operation.urn}" with:`,
      ...docString(given === undefined ? "" : yamlText(given)),
      ...(value === undefined ? [`    Then the output is "${output}"`] : [`    Then the output is "${output}":`, ...docString(value)]),
    ];
  };
  const scenarios = operation.outputs.flatMap(({ name: output, value }) => (condition ? ANSWERS.flatMap((answer) => scenario(answer, output, answer)) : scenario(output, output, value === undefined ? undefined : "")));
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

const featureTexts = (folder: string): string[] => (existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith(".feature")).map((file) => readFileSync(join(folder, file), "utf8")) : []);

const warning = (place: string, rule: typeof builtFilesLoadRule): string[] => problemLines(place, { ...problem(0, rule), severity: "warning" });

const load = async (set: DomainModel[], models: Map<string, DomainModel>, out: string): Promise<LoadedModules | { lines: string[] }> => {
  let path = join(out, "runtime.ts");
  try {
    const rt = (await import(pathToFileURL(path).href)) as typeof Runtime;
    const loaded: LoadedModules = { rt, modules: new Map(), models };
    for (const model of set) {
      path = join(out, `${model.contract.domain}.generated.ts`);
      if (existsSync(path)) loaded.modules.set(model.contract.domain, (await import(pathToFileURL(path).href)) as GeneratedModule);
    }
    return loaded;
  } catch (error) {
    return { lines: [...warning(path, builtFilesLoadRule), causeLine(error)] };
  }
};

export const writeScenarioStubs = async (files: ContractFile[], out: string, budget = INPUT_BUDGET): Promise<{ written: string[]; lines: string[] }> => {
  const built = Object.entries(buildModels(files).models ?? {});
  const set = [...built.map(([, model]) => model), coreModel()];
  const models = new Map(set.map((model) => [model.contract.urn, model]));
  const missing = built.flatMap(([file, model]) =>
    Object.entries(model.operations).flatMap(([name, operation]) => {
      const folder = join(out, `${basename(file, ".contract.yaml")}.features`);
      const path = join(folder, `${name}.feature`);
      const condition = isCondition(set, operation);
      return (isCheck(set, operation) && !condition) || existsSync(path) ? [] : [{ file, model, name, operation, condition, folder, path }];
    }),
  );
  const rules = built.flatMap(([file, model]) => {
    const folder = join(out, `${basename(file, ".contract.yaml")}.features`);
    const texts = featureTexts(folder);
    return Object.entries(model.rules).flatMap(([ruleName, rule]) => {
      const { contract, name } = partName(rule.check);
      const operation = model.operations[name];
      const path = join(folder, `${name}.feature`);
      if (contract !== model.contract.urn || operation === undefined || isCondition(set, operation) || existsSync(path) || texts.some((text) => text.includes(`refused by "${rule.urn}"`))) return [];
      return [{ file, model, name, ruleName, rule, operation, folder, path }];
    });
  });
  if (missing.length + rules.length === 0) return { written: [], lines: [] };
  const loaded = await load(set, models, out);
  const lines = "lines" in loaded ? loaded.lines : [];
  const paths = missing.map(({ path }) => path);
  for (const { file, model, name, operation, condition, folder, path } of missing) {
    const inputs = "lines" in loaded ? undefined : within(budget, () => inputFor(loaded, model, name, operation, condition));
    if (inputs === undefined && !("lines" in loaded)) lines.push(...warning(`${file}#/operations/${name}`, inputsInTimeRule));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, stubOf(name, operation, condition, inputs?.made ?? {}), { flag: "wx" });
  }
  for (const { file, model, name, ruleName, rule, operation, folder, path } of rules) {
    if (existsSync(path)) continue;
    const found = "lines" in loaded ? undefined : within(budget, () => ruleStubOf(loaded, models, model, operation, rule));
    if (found === undefined && !("lines" in loaded)) lines.push(...warning(`${file}#/rules/${ruleName}`, inputsInTimeRule));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, ruleStubText(name, ruleName, rule, found?.made ?? ruleStubOf(undefined, models, model, operation, rule)), { flag: "wx" });
    paths.push(path);
  }
  return { written: paths, lines };
};
