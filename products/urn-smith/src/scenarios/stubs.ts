import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { stringify } from "yaml";
import type { ContractFile } from "../contract/check-set.ts";
import { camel, partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { type Checker, inputsOf, plainOf } from "../value-generator/value-generator.ts";
import type { BodyModel, DomainModel, OperationModel, TypeModel, ValueModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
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

const stubOf = (loaded: LoadedModules | undefined, models: Map<string, DomainModel>, model: DomainModel, name: string, operation: OperationModel): string => {
  const guards = operation.outputs.flatMap((output): BodyModel[] => (typeof output.when === "object" ? [output.when] : []));
  const inputs = loaded === undefined ? [] : inputsOf(models, operation.input, guards, checkerOf(loaded));
  const scenarios = operation.outputs
    .filter((output) => output.value !== undefined)
    .map((output) => {
      const input = loaded === undefined ? undefined : inputs.find((value) => reaches(loaded, model, name, operation, output.name, value));
      return [
        "",
        `  Scenario: ${name} gives ${output.name}`,
        `    When I run "${operation.urn}" with:`,
        ...docString(input === undefined ? "" : yamlText(input)),
        `    Then the output is "${output.name}":`,
        ...docString(""),
      ];
    });
  return [`Feature: ${name}`, `  ${operation.description}`, `  ${operation.intent}`, ...scenarios.flat(), ""].join("\n");
};

const load = async (set: DomainModel[], out: string): Promise<LoadedModules | undefined> => {
  try {
    const rt = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof Runtime;
    const loaded: LoadedModules = { rt, modules: new Map() };
    for (const model of set) {
      const file = join(out, `${model.contract.domain}.generated.ts`);
      if (existsSync(file)) loaded.modules.set(model.contract.domain, (await import(pathToFileURL(file).href)) as GeneratedModule);
    }
    return loaded;
  } catch {
    return undefined;
  }
};

export const writeScenarioStubs = async (files: ContractFile[], out: string): Promise<string[]> => {
  const built = Object.entries(buildModels(files).models ?? {});
  const set = [...built.map(([, model]) => model), coreModel()];
  const loaded = await load(set, out);
  const models = new Map(set.map((model) => [model.contract.urn, model]));
  const written: string[] = [];
  for (const [file, model] of built) {
    const folder = join(out, `${basename(file, ".contract.yaml")}.features`);
    for (const [name, operation] of Object.entries(model.operations)) {
      if (!operation.outputs.some((output) => output.value !== undefined) || isCheck(set, operation)) continue;
      const path = join(folder, `${name}.feature`);
      if (existsSync(path)) continue;
      mkdirSync(folder, { recursive: true });
      writeFileSync(path, stubOf(loaded, models, model, name, operation), { flag: "wx" });
      written.push(path);
    }
  }
  return written;
};
