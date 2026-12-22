import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { type ContractFile, problemLines } from "../contract/check-set.ts";
import { builtFilesLoadRule, inputsInTimeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, inputsOf, plainOf } from "../value-generator/value-generator.ts";
import type { BodyModel, DomainModel, OperationModel, TypeModel, ValueModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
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

const reaches = (loaded: LoadedModules, model: DomainModel, name: string, operation: OperationModel, output: string, value: ValueModel): boolean => {
  const schema = schemaOf(loaded, operation.input);
  const parsed = schema === undefined ? undefined : loaded.rt.parse(schema, plain(loaded, value));
  if (parsed?.ok === false) return false;
  const pick = loaded.modules.get(model.contract.domain)?.[`${camel(name)}OutputName`];
  if (typeof pick !== "function") return operation.outputs.length === 1;
  try {
    return (pick as (input: unknown) => unknown)(parsed === undefined ? plain(loaded, value) : parsed.value) === output;
  } catch {
    return false;
  }
};

const yamlText = (value: ValueModel): string => {
  const shown = plainOf(value, (decimal) => Number(decimal));
  return stringify(shown).trimEnd();
};

const docString = (text: string): string[] => ['      """', ...(text === "" ? [] : text.split("\n").map((line) => `      ${line}`)), '      """'];

const inputsFor = (loaded: LoadedModules, models: Map<string, DomainModel>, model: DomainModel, name: string, operation: OperationModel, outputs: string[]): Map<string, ValueModel | undefined> => {
  const guards = operation.outputs.flatMap((output): BodyModel[] => (typeof output.when === "object" ? [output.when] : []));
  const inputs = inputsOf(models, operation.input, guards, checkerOf(loaded));
  const reached = (output: string): ValueModel | undefined =>
    inputs.find((value) => {
      tick();
      return reaches(loaded, model, name, operation, output, value);
    });
  return new Map(outputs.map((output) => [output, reached(output)]));
};

const stubOf = (name: string, operation: OperationModel, outputs: string[], inputs: Map<string, ValueModel | undefined>): string => {
  const scenarios = outputs.map((output) => {
    const input = inputs.get(output);
    return [
      "",
      `  Scenario: ${name} gives ${output}`,
      `    When I run "${operation.urn}" with:`,
      ...docString(input === undefined ? "" : yamlText(input)),
      `    Then the output is "${output}":`,
      ...docString(""),
    ];
  });
  return [`Feature: ${name}`, `  ${operation.description}`, `  ${operation.intent}`, ...scenarios.flat(), ""].join("\n");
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
      const outputs = operation.outputs.filter((output) => output.value !== undefined).map((output) => output.name);
      const folder = join(out, `${basename(file, ".contract.yaml")}.features`);
      const path = join(folder, `${name}.feature`);
      return outputs.length === 0 || isCheck(set, operation) || existsSync(path) ? [] : [{ file, model, name, operation, outputs, folder, path }];
    }),
  );
  if (missing.length === 0) return { written: [], lines: [] };
  const loaded = await load(set, out);
  const lines = "lines" in loaded ? loaded.lines : [];
  for (const { file, model, name, operation, outputs, folder, path } of missing) {
    const inputs = "lines" in loaded ? undefined : within(budget, () => inputsFor(loaded, models, model, name, operation, outputs));
    if (inputs === undefined && !("lines" in loaded)) lines.push(...warning(`${file}#/operations/${name}`, inputsInTimeRule));
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, stubOf(name, operation, outputs, inputs?.made ?? new Map()), { flag: "wx" });
  }
  return { written: missing.map(({ path }) => path), lines };
};
