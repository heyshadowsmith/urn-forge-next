import type { DomainModel } from "../../model/model.ts";
import { coreModel } from "../../model/normalize.ts";
import { type Context, quote } from "./context.ts";
import { emitDefinition, emitRule, inOrder } from "./definitions.ts";
import { camel, escaped, functionName, generatedNames, implementationInterface, type NamedParts, partName } from "./names.ts";
import { readYaml } from "../../contract/read.ts";
import { Decimal } from "../../contracts/runtime.ts";
import { stateTags } from "./state-tags.ts";
import { emitOperation, implementationMembers } from "./operations.ts";

const aliasesOf = (model: DomainModel): Map<string, string> => new Map(Object.keys(model.uses).map((urn) => [urn, camel(partName(urn).domain)]));

export const fileName = (model: DomainModel): string => `${model.contract.domain}.generated.ts`;

export const implementationFileName = (domain: string): string => `${domain}.implementation.ts`;

export const namedParts = (model: DomainModel): NamedParts => ({
  domain: model.contract.domain,
  definitions: Object.entries(model.definitions).map(([name, definition]) => ({ name, generic: Object.keys(definition.typeParameters).length > 0, object: definition.properties !== undefined })),
  rules: Object.keys(model.rules),
  operations: Object.entries(model.operations).map(([name, { outputs, rules }]) => ({ name, outputs: outputs.length, valued: outputs.some((output) => output.value !== undefined), ruled: rules.length > 0 })),
});

const IMPLEMENTATION_NOTES = [
  "/**",
  " * What each function of the implementation takes and gives.",
  " *",
  ' * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").',
  " * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.",
  " * An implementation keeps no state, reads no clock and imports only the files beside it.",
  " */",
];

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
  const operations = Object.entries(model.operations);
  const members = implementationMembers(context, operations);
  const declared = members.length === 0 ? [] : ["", ...(model.contract.urn === coreModel().contract.urn ? [] : IMPLEMENTATION_NOTES), `export interface ${implementationInterface(model.contract.domain)} {`, ...members, "}"];
  const functions = operations.flatMap(([name, operation]) => ["", ...emitOperation(context, name, operation)]);
  const path = (other: DomainModel): string => `./${fileName(other)}`;
  const imports = [...context.used]
    .map((urn) => [context.aliases.get(urn) ?? camel(partName(urn).domain), byUrn.get(urn)] as const)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([alias, other]) => `import * as ${alias} from ${quote(other === undefined ? "" : path(other))};`);
  const implementationImport = members.length === 0 ? [] : [`import { implementation } from ${quote(`./${implementationFileName(model.contract.domain)}`)};`];
  return [`import * as v from "valibot";`, `import * as rt from "./runtime.ts";`, ...imports, ...implementationImport, ...rules, ...parts, ...declared, ...functions, ""].join("\n");
};

export const implementationStubText = (model: DomainModel, set: DomainModel[] = [model]): string | undefined => {
  const byUrn = new Map(set.map((other) => [other.contract.urn, other]));
  const members = Object.entries(model.operations).flatMap(([name, operation]) => {
    const tags = stateTags(byUrn, model, operation);
    const missing = (indent: string): string => (tags.length === 0 ? `missing(${quote(operation.urn)})` : ["missing(", ...[operation.urn, ...tags].map((text) => `${indent}  ${quote(text)},`), `${indent})`].join("\n"));
    const valued = operation.outputs.filter((output) => output.value !== undefined);
    if (operation.outputs.length === 1 && valued.length === 1) return [`  ${functionName(name)}: ${missing("  ")},`];
    if (valued.length === 0) return [];
    return [`  ${functionName(name)}: {`, ...valued.map((output) => `    ${escaped(camel(output.name))}: ${missing("    ")},`), "  },"];
  });
  if (members.length === 0) return undefined;
  const name = implementationInterface(model.contract.domain);
  const shows = members.some((member) => member.includes("missing(\n"));
  return [
    `import type { ${name} } from ${quote(`./${fileName(model)}`)};`,
    `import { Failure } from "./runtime.ts";`,
    "",
    shows ? "const missing: (operation: string, ...states: string[]) => () => never = (operation) => () => {" : "const missing = (operation: string) => (): never => {",
    `  throw new Failure(operation, "is not written yet");`,
    "};",
    "",
    `export const implementation: ${name} = {`,
    ...members,
    "};",
    "",
  ].join("\n");
};

export const coreText = (): string => {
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

export const coreContractText = (contract: string): string => {
  const { value } = readYaml(contract);
  return `import { Decimal } from "./runtime.ts";\n\nexport const CORE_CONTRACT: Record<string, unknown> = ${literal(value, "")};\n`;
};

export const ownContractText = (model: DomainModel): string => emitContract(model, [model, coreModel()]);
