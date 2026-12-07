import { camel } from "../../expr/evaluate.ts";
import type { CapabilityDomainModel, Derivation, Element } from "../../ir/model.ts";
import { doc, pascal } from "./emit.ts";

const TYPES: Record<Element["type"], string> = {
  string: "string",
  integer: "bigint",
  number: "number",
  boolean: "boolean",
  array: "readonly unknown[]",
  object: "Readonly<Record<string, unknown>>",
};

const sorted = (names: string[]): string[] => [...new Set(names)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

const fieldType = (model: CapabilityDomainModel, name: string): string => `${pascal(model.header.root)}${pascal(name)}`;

const signature = (model: CapabilityDomainModel, derivation: Derivation): string[] => {
  const parameters = derivation.inputs.map((input) => `${camel(input.name)}: ${input.field === undefined ? TYPES[input.type] : fieldType(model, input.name)}`);
  return ["", ...doc(derivation.meta, derivation.urn), `export type ${pascal(derivation.name)} = (${parameters.join(", ")}) => ${TYPES[derivation.output]};`];
};

export const emitSignatures = (model: CapabilityDomainModel, name: string): string => {
  const imports = sorted(model.derivations.flatMap((derivation) => derivation.inputs.filter((input) => input.field !== undefined).map((input) => fieldType(model, input.name))));
  return [
    ...(imports.length === 0 ? [] : [`import type { ${imports.join(", ")} } from "./${name}.gen.ts";`]),
    ...model.derivations.flatMap((derivation) => signature(model, derivation)),
    "",
  ]
    .join("\n")
    .replace(/^\n/, "");
};

export const emitCore = (model: CapabilityDomainModel, name: string): string =>
  [
    `import type { ${sorted(model.derivations.map((derivation) => pascal(derivation.name))).join(", ")} } from "./${name}.core.gen.ts";`,
    ...model.derivations.flatMap((derivation) => [
      "",
      `export const ${camel(derivation.name)}: ${pascal(derivation.name)} = () => {`,
      `  throw new Error(${JSON.stringify(`${derivation.urn} is not written yet`)});`,
      "};",
    ]),
    "",
  ].join("\n");
