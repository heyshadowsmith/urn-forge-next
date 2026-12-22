import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { type ContractFile, problemLines } from "../contract/check-set.ts";
import { builtFilesLoadRule, inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, inputsOf, plainOf } from "../value-generator/value-generator.ts";
import { type BodyModel, conditionsOf, type DomainModel, type OperationModel, type TypeModel, type ValueModel } from "../model/model.ts";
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
  if (missing.length === 0) return { written: [], lines: [] };
  const loaded = await load(set, out);
  const lines = "lines" in loaded ? loaded.lines : [];
  for (const { file, model, name, operation, condition, folder, path } of missing) {
    const inputs = "lines" in loaded ? undefined : within(budget, () => inputsFor(loaded, models, model, name, operation, condition));
    if (inputs === undefined && !("lines" in loaded)) lines.push(...warning(`${file}#/operations/${name}`, inputsInTimeRule));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, stubOf(name, operation, condition, inputs?.made ?? new Map()), { flag: "wx" });
  }
  return { written: missing.map(({ path }) => path), lines };
};
