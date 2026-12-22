import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { type ContractFile, problemLines } from "../contract/check-set.ts";
import { builtFilesLoadRule, inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, edgesOf, inputsOf, plainOf } from "../value-generator/value-generator.ts";
import { type BodyModel, conditionsOf, type DomainModel, type OperationModel, type RuleModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
import { evaluable } from "../value-generator/reference-evaluator.ts";
import { INPUT_BUDGET, tick, within } from "../value-generator/budget.ts";
import { causeLine, problem } from "./read.ts";
import type { GeneratedModule } from "./sandbox.ts";

type Schema = Parameters<typeof Runtime.parse>[0];

interface LoadedModules {
  rt: typeof Runtime;
  modules: Map<string, GeneratedModule>;
}

const schemaOf = (loaded: LoadedModules, type: TypeModel): Schema | undefined => {
  if (!("ref" in type) || Object.keys(type.arguments).length > 0) return undefined;
  const { domain, name } = partName(type.ref);
  const schema = loaded.modules.get(domain)?.[`${pascal(name)}Schema`];
  return typeof schema === "object" && schema !== null ? (schema as Schema) : undefined;
};

const plain = (loaded: LoadedModules, value: ValueModel): unknown => plainOf(value, (decimal) => loaded.rt.Decimal.of(decimal));

const checkerOf =
  (loaded: LoadedModules): Checker =>
  (type, value) => {
    const schema = schemaOf(loaded, type);
    if (schema === undefined) return undefined;
    const parsed = loaded.rt.parse(schema, plain(loaded, value));
    return parsed.ok ? [] : parsed.issues.map(({ rule, path }) => ({ rule, path }));
  };

const isCheck = (models: DomainModel[], operation: OperationModel): boolean => models.some((model) => Object.values(model.rules).some((rule) => rule.check === operation.urn));

const isCondition = (models: DomainModel[], operation: OperationModel): boolean => models.some((model) => Object.values(model.operations).some((other) => conditionsOf(other).includes(operation.urn)));

const ANSWERS = ["true", "false"];

const reaches = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel, answer: string, condition: boolean, value: ValueModel): boolean => {
  const schema = schemaOf(loaded, operation.input);
  const parsed = schema === undefined ? undefined : loaded.rt.parse(schema, plain(loaded, value));
  if (parsed?.ok === false) return false;
  const pick = loaded.modules.get(model.contract.domain)?.[condition ? camel(name) : `${camel(name)}OutputName`];
  if (typeof pick !== "function") return operation.outputs.length === 1;
  try {
    return String((pick as (input: unknown) => unknown)(parsed === undefined ? plain(loaded, value) : parsed.value)) === answer;
  } catch {
    return false;
  }
};

const yamlText = (value: ValueModel): string => {
  const shown = plainOf(value, (decimal) => Number(decimal));
  return stringify(shown).trimEnd();
};

const docString = (text: string): string[] => ['      """', ...(text === "" ? [] : text.split("\n").map((line) => `      ${line}`)), '      """'];

const bodyOf = (models: Map<string, DomainModel>, urn: string): BodyModel[] => {
  const { contract, name } = partName(urn);
  const body = models.get(contract)?.operations[name]?.body;
  return body === undefined || body === "none" ? [] : [body];
};

const inputsFor = (loaded: LoadedModules, models: Map<string, DomainModel>, model: DomainModel, name: string, operation: OperationModel, condition: boolean): Map<string, ValueModel | undefined> => {
  const deciders = condition ? [operation.urn] : conditionsOf(operation);
  if (deciders.length > 0 && !(evaluable(models, operation) && (!condition || operation.body !== "none"))) return new Map();
  const inputs = inputsOf(models, operation.input, deciders.flatMap((urn) => bodyOf(models, urn)), checkerOf(loaded));
  const reached = (answer: string): ValueModel | undefined =>
    inputs.find((value) => {
      tick();
      return reaches(loaded, model, name, operation, answer, condition, value);
    });
  return new Map((condition ? ANSWERS : operation.outputs.map((output) => output.name)).map((answer) => [answer, reached(answer)]));
};

const stubOf = (name: string, operation: OperationModel, condition: boolean, inputs: Map<string, ValueModel | undefined>): string => {
  const scenario = (answer: string, output: string, value: string | undefined): string[] => {
    const input = inputs.get(answer);
    return [
      "",
      `  Scenario: ${name} gives ${answer}`,
      `    When I run "${operation.urn}" with:`,
      ...docString(input === undefined ? "" : yamlText(input)),
      ...(value === undefined ? [`    Then the output is "${output}"`] : [`    Then the output is "${output}":`, ...docString(value)]),
    ];
  };
  const scenarios = operation.outputs.flatMap(({ name: output, value }) => (condition ? ANSWERS.flatMap((answer) => scenario(answer, output, answer)) : scenario(output, output, value === undefined ? undefined : "")));
  return [`Feature: ${name}`, `  ${operation.description}`, `  ${operation.intent}`, ...scenarios, ""].join("\n");
};

interface RuleStub {
  when: string;
  input: ValueModel | undefined;
  then: string[];
}

const refusedInput = (loaded: LoadedModules, models: Map<string, DomainModel>, model: DomainModel, name: string, operation: OperationModel, rule: RuleModel): ValueModel | undefined => {
  const pick = loaded.modules.get(model.contract.domain)?.[`${camel(name)}OutputName`];
  if (typeof pick !== "function") return undefined;
  const schema = schemaOf(loaded, operation.input);
  return inputsOf(models, operation.input, bodyOf(models, rule.check), checkerOf(loaded)).find((value) => {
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

const ruleStubOf = (loaded: LoadedModules | undefined, models: Map<string, DomainModel>, model: DomainModel, name: string, operation: OperationModel, rule: RuleModel): RuleStub => {
  const uses = (part: { rules: { rule: string }[] }): boolean => rule.severity === "error" && part.rules.some((use) => use.rule === rule.urn);
  const definition = Object.values(model.definitions).find((each) => Object.keys(each.typeParameters).length === 0 && uses(each));
  if (definition !== undefined) {
    const edges = loaded === undefined ? [] : edgesOf(models, { ref: definition.urn, arguments: {} }, checkerOf(loaded));
    return { when: `check a "${definition.urn}"`, input: edges.find((edge) => edge.rule === rule.urn && edge.path.length === 0)?.refused, then: [`    Then the value is refused by "${rule.urn}"`] };
  }
  const [used] = Object.entries(model.operations).filter(([, each]) => uses(each));
  if (used !== undefined) {
    return { when: `run "${used[1].urn}"`, input: loaded === undefined ? undefined : refusedInput(loaded, models, model, used[0], used[1], rule), then: [`    Then the input is refused by "${rule.urn}"`] };
  }
  const input = loaded === undefined ? undefined : inputsFor(loaded, models, model, name, operation, true).get("false");
  return { when: `run "${operation.urn}"`, input, then: [`    Then the output is "${operation.outputs[0]?.name ?? "result"}":`, ...docString("false")] };
};

const ruleStubText = (name: string, ruleName: string, rule: RuleModel, stub: RuleStub): string =>
  [`Feature: ${name}`, `  ${rule.description}`, `  ${rule.intent}`, "", `  Scenario: ${ruleName} refuses a value`, `    When I ${stub.when} with:`, ...docString(stub.input === undefined ? "" : yamlText(stub.input)), ...stub.then, ""].join("\n");

const featureTexts = (folder: string): string[] => (existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith(".feature")).map((file) => readFileSync(join(folder, file), "utf8")) : []);

const warning = (place: string, rule: typeof builtFilesLoadRule): string[] => problemLines(place, { ...problem(0, rule), severity: "warning" });

const load = async (set: DomainModel[], out: string): Promise<LoadedModules | { lines: string[] }> => {
  let path = join(out, "runtime.ts");
  try {
    const rt = (await import(pathToFileURL(path).href)) as typeof Runtime;
    const loaded: LoadedModules = { rt, modules: new Map() };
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
  const loaded = await load(set, out);
  const lines = "lines" in loaded ? loaded.lines : [];
  const written = missing.map(({ path }) => path);
  for (const { file, model, name, operation, condition, folder, path } of missing) {
    const inputs = "lines" in loaded ? undefined : within(budget, () => inputsFor(loaded, models, model, name, operation, condition));
    if (inputs === undefined && !("lines" in loaded)) lines.push(...warning(`${file}#/operations/${name}`, inputsInTimeRule));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, stubOf(name, operation, condition, inputs?.made ?? new Map()), { flag: "wx" });
  }
  for (const { file, model, name, ruleName, rule, operation, folder, path } of rules) {
    if (existsSync(path)) continue;
    const found = "lines" in loaded ? undefined : within(budget, () => ruleStubOf(loaded, models, model, name, operation, rule));
    if (found === undefined && !("lines" in loaded)) lines.push(...warning(`${file}#/rules/${ruleName}`, inputsInTimeRule));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, ruleStubText(name, ruleName, rule, found?.made ?? ruleStubOf(undefined, models, model, name, operation, rule)), { flag: "wx" });
    written.push(path);
  }
  return { written, lines };
};
