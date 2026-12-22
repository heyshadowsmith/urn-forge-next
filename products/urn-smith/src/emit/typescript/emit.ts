import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { DomainModel } from "../../model/model.ts";
import { checkingModel, coreModel, scenarioModel } from "../../model/normalize.ts";
import { type Context, quote } from "./context.ts";
import { emitDefinition, emitRule, inOrder } from "./definitions.ts";
import { camel, escaped, functionName, generatedNames, implementationInterface, type NamedParts, partName } from "./names.ts";
import { readYaml } from "../../contract/read.ts";
import { Decimal } from "../../contracts/runtime.ts";
import { emitOperation, implementationMembers, SPECIAL } from "./operations.ts";

const aliasesOf = (model: DomainModel): Map<string, string> => new Map(Object.keys(model.uses).map((urn) => [urn, camel(partName(urn).domain)]));

export const fileName = (model: DomainModel): string => `${model.contract.domain}.generated.ts`;

export const implementationFileName = (domain: string): string => `${domain}.implementation.ts`;

export const namedParts = (model: DomainModel): NamedParts => ({
  domain: model.contract.domain,
  definitions: Object.entries(model.definitions).map(([name, definition]) => ({ name, generic: Object.keys(definition.typeParameters).length > 0, object: definition.properties !== undefined })),
  rules: Object.keys(model.rules),
  operations: Object.entries(model.operations)
    .filter(([, operation]) => !SPECIAL.has(operation.urn))
    .map(([name, { outputs, rules, body }]) => ({ name, outputs: outputs.length, valued: outputs.some((output) => output.value !== undefined), ruled: rules.length > 0, compiled: body !== "none" })),
});

export const emitContract = (model: DomainModel, set: DomainModel[]): string => {
  const byUrn = new Map(set.map((other) => [other.contract.urn, other]));
  const context: Context = { model, byUrn, aliases: aliasesOf(model), used: new Set(), pending: new Set(), declared: new Set(generatedNames(namedParts(model)).flatMap(({ text, space }) => (space === "value" ? [text] : []))) };
  const definitions = inOrder(model);
  for (const [, definition] of definitions) context.pending.add(definition.urn);
  const rules = Object.entries(model.rules).flatMap(([name, rule]) => ["", ...emitRule(name, rule)]);
  const parts = definitions.flatMap(([name, definition]) => {
    const text = emitDefinition(context, name, definition);
    context.pending.delete(definition.urn);
    return ["", ...text];
  });
  const operations = Object.entries(model.operations).filter(([, operation]) => !SPECIAL.has(operation.urn));
  const members = implementationMembers(context, operations.filter(([, operation]) => operation.body === "none"));
  const declared = members.length === 0 ? [] : ["", `export interface ${implementationInterface(model.contract.domain)} {`, ...members, "}"];
  const functions = operations.flatMap(([name, operation]) => ["", ...emitOperation(context, name, operation)]);
  const path = (other: DomainModel): string => `./${fileName(other)}`;
  const imports = [...context.used]
    .map((urn) => [context.aliases.get(urn) ?? camel(partName(urn).domain), byUrn.get(urn)] as const)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([alias, other]) => `import * as ${alias} from ${quote(other === undefined ? "" : path(other))};`);
  const implementationImport = members.length === 0 ? [] : [`import { implementation } from ${quote(`./${implementationFileName(model.contract.domain)}`)};`];
  return [`import * as v from "valibot";`, `import * as rt from "./runtime.ts";`, ...imports, ...implementationImport, ...rules, ...parts, ...declared, ...functions, ""].join("\n");
};

export const implementationStubText = (model: DomainModel): string | undefined => {
  const members = Object.entries(model.operations)
    .filter(([, operation]) => operation.body === "none" && !SPECIAL.has(operation.urn))
    .flatMap(([name, operation]) => {
      const missing = `missing(${quote(operation.urn)})`;
      const valued = operation.outputs.filter((output) => output.value !== undefined);
      if (operation.outputs.length === 1 && valued.length === 1) return [`  ${functionName(name)}: ${missing},`];
      if (valued.length === 0) return [];
      return [`  ${functionName(name)}: {`, ...valued.map((output) => `    ${escaped(camel(output.name))}: ${missing},`), "  },"];
    });
  if (members.length === 0) return undefined;
  const name = implementationInterface(model.contract.domain);
  return [
    `import type { ${name} } from ${quote(`./${fileName(model)}`)};`,
    `import { Failure } from "./runtime.ts";`,
    "",
    "const missing = (operation: string) => (): never => {",
    `  throw new Failure(operation, "is not written yet");`,
    "};",
    "",
    `export const implementation: ${name} = {`,
    ...members,
    "};",
    "",
  ].join("\n");
};

export const RUNTIME_DIRECTORY = fileURLToPath(new URL("../../contracts/", import.meta.url));

const coreText = (): string => {
  const model = coreModel();
  return emitContract(model, [model]);
};

const literal = (value: unknown, indent: string): string => {
  if (value instanceof Decimal) return `Decimal.of(${JSON.stringify(value.toString())})`;
  const inner = `${indent}  `;
  if (Array.isArray(value)) return value.length === 0 ? "[]" : `[\n${value.map((item) => `${inner}${literal(item, inner)},\n`).join("")}${indent}]`;
  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value);
    return entries.length === 0 ? "{}" : `{\n${entries.map(([key, item]) => `${inner}${JSON.stringify(key)}: ${literal(item, inner)},\n`).join("")}${indent}}`;
  }
  return JSON.stringify(value);
};

const coreContractText = (): string => {
  const { value } = readYaml(readFileSync(new URL("../../contracts/core.contract.yaml", import.meta.url), "utf8"));
  return `import { Decimal } from "./runtime.ts";\n\nexport const CORE_CONTRACT: Record<string, unknown> = ${literal(value, "")};\n`;
};

const ownContractText = (build: () => DomainModel) => (): string => {
  const model = build();
  return emitContract(model, [model, coreModel()]);
};

export const OWN_CONTRACT_FILES: Record<string, () => string> = {
  "core.generated.ts": coreText,
  "core-contract.generated.ts": coreContractText,
  "contract-checking.generated.ts": ownContractText(checkingModel),
  "scenario-checking.generated.ts": ownContractText(scenarioModel),
};
