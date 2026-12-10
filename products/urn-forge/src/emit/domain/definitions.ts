import type { DefinitionIr, DomainModel, RuleIr, TypeIr } from "../../model/model.ts";
import { type Context, doc, key, listOf, quote, ruleCheckText, schemaText, typeParameters, typeText } from "./context.ts";
import { camel, partName, pascal } from "./names.ts";

const brand = (urn: string): string => `v.Brand<${quote(urn)}>`;

const shape = (context: Context, definition: DefinitionIr): { type: string; schema: string } => {
  if (definition.narrows !== undefined) return { type: typeText(context, definition.narrows), schema: schemaText(context, definition.narrows) };
  if (definition.properties !== undefined) {
    const properties = Object.entries(definition.properties);
    return {
      type: ["{", ...properties.map(([name, property]) => `  ${key(name)}${property.required ? "" : "?"}: ${typeText(context, property.type)};`), "}"].join("\n"),
      schema: `rt.object({ ${properties.map(([name, property]) => `${key(name)}: ${schemaText(context, property.type)}`).join(", ")} }, ${quote(context.model.contract.callers)})`,
    };
  }
  if (definition.items !== undefined) return { type: listOf(typeText(context, definition.items)), schema: `rt.list(${schemaText(context, definition.items)})` };
  if (definition.values !== undefined) {
    const keys = definition.keys ?? { kind: "string" };
    return { type: `Record<${typeText(context, keys)}, ${typeText(context, definition.values)}>`, schema: `rt.map(${schemaText(context, keys)}, ${schemaText(context, definition.values)})` };
  }
  if (definition.variants !== undefined) {
    const variants = Object.entries(definition.variants);
    const { tag } = definition;
    if (tag !== undefined) {
      return {
        type: `(${variants.map(([name, variant]) => `({ ${key(tag)}: ${quote(name)} } & ${typeText(context, variant.type)})`).join(" | ")})`,
        schema: `rt.unionByTag(${quote(tag)}, { ${variants.map(([name, variant]) => `${key(name)}: ${schemaText(context, variant.type)}`).join(", ")} })`,
      };
    }
    return {
      type: `(${variants.map(([, variant]) => typeText(context, variant.type)).join(" | ")})`,
      schema: `rt.unionByJsonType({ ${variants.map(([, variant]) => `${variant.json ?? "object"}: ${schemaText(context, variant.type)}`).join(", ")} })`,
    };
  }
  const kind = { kind: definition.kind as "decimal" };
  return { type: typeText(context, kind), schema: schemaText(context, kind) };
};

export const emitDefinition = (context: Context, name: string, definition: DefinitionIr): string[] => {
  const parameters = Object.keys(definition.typeParameters);
  const { type, schema } = shape(context, definition);
  const checks = definition.rules.map((use) => ruleCheckText(context, use));
  const Name = pascal(name);
  const declared = typeParameters(definition.typeParameters);
  const generics = parameters.length === 0 ? "" : `<${parameters.map(pascal).join(", ")}>`;
  const result = `${Name}${generics}`;
  const body = `rt.define<${result}>(${[quote(definition.urn), schema, ...checks].join(", ")})`;
  const value =
    parameters.length === 0
      ? `export const ${Name}Schema: v.GenericSchema<unknown, ${Name}> = ${body};`
      : `export const ${camel(name)}Schema = ${declared}(${parameters.map((parameter) => `${new RegExp(`\\b${camel(parameter)}\\b`).test(schema) ? "" : "_"}${camel(parameter)}: v.GenericSchema<unknown, ${pascal(parameter)}>`).join(", ")}): v.GenericSchema<unknown, ${result}> =>\n  ${body};`;
  const types =
    definition.properties === undefined
      ? [`export type ${Name}${declared} = ${type} & ${brand(definition.urn)};`]
      : [`export type ${Name}Fields${declared} = ${type};`, "", ...doc(definition), `export type ${Name}${declared} = ${Name}Fields${generics} & ${brand(definition.urn)};`];
  return [...doc(definition), ...types, "", ...doc(definition), value];
};

const references = (type: TypeIr | undefined): string[] => {
  if (type === undefined) return [];
  if ("ref" in type) return [type.ref, ...Object.values(type.arguments).flatMap(references)];
  if ("function" in type) return [...Object.values(type.function.takes).flatMap(references), ...references(type.function.gives)];
  if ("list" in type) return references(type.list);
  if ("map" in type) return references(type.map);
  return [];
};

const uses = (definition: DefinitionIr): string[] => [
  ...references(definition.narrows),
  ...Object.values(definition.properties ?? {}).flatMap((property) => references(property.type)),
  ...references(definition.items),
  ...references(definition.keys),
  ...references(definition.values),
  ...Object.values(definition.variants ?? {}).flatMap((variant) => references(variant.type)),
];

export const inOrder = (model: DomainModel): [string, DefinitionIr][] => {
  const order: [string, DefinitionIr][] = [];
  const seen = new Set<string>();
  const visit = (name: string): void => {
    const definition = model.definitions[name];
    if (definition === undefined || seen.has(name)) return;
    seen.add(name);
    for (const urn of uses(definition)) {
      const part = partName(urn);
      if (part.contract === model.contract.urn) visit(part.name);
    }
    order.push([name, definition]);
  };
  for (const name of Object.keys(model.definitions)) visit(name);
  return order;
};

const message = (parts: RuleIr["failureMessage"]): string => `[${parts.map((part) => (typeof part === "string" ? quote(part) : `{ parameter: ${quote(part.parameter)} }`)).join(", ")}]`;

export const emitRule = (name: string, rule: RuleIr): string[] => [
  ...doc(rule),
  `export const ${camel(name)}Rule: rt.Rule = {`,
  `  urn: ${quote(rule.urn)},`,
  `  severity: ${quote(rule.severity)},`,
  `  message: ${message(rule.failureMessage)},`,
  `  fix: ${message(rule.fix)},`,
  "};",
];
