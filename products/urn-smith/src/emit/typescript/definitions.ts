import type { DefinitionModel, DomainModel, RuleModel, RuleUseModel, TypeModel } from "../../model/model.ts";
import { requiredNames } from "../../model/required.ts";
import { type Context, definitionOf, doc, key, listOf, localName, quote, ruleCheckText, schemaText, typeParameters, typeText, uncheckedDoc, uncheckedText } from "./context.ts";
import { fieldsName, partName, pascal, ruleName, schemaName, uncheckedName } from "./names.ts";

const brand = (urn: string): string => `v.Brand<${quote(urn)}>`;

const requiredIn = (context: Context, type: TypeModel): string[] => {
  const definition = "ref" in type ? definitionOf(context, type.ref) : undefined;
  if (definition === undefined) return [];
  return [...requiredNames(definition.rules), ...(definition.narrows === undefined ? [] : requiredIn(context, definition.narrows))];
};

type Text = (context: Context, type: TypeModel) => string;

const narrowedText = (context: Context, narrows: TypeModel, rules: RuleUseModel[], textOf: Text): string => {
  const text = textOf(context, narrows);
  const known = requiredIn(context, narrows);
  const added = requiredNames(rules).filter((name) => !known.includes(name));
  return added.length === 0 ? text : `${text} & Required<Pick<${text}, ${added.map(quote).join(" | ")}>>`;
};

const shapeText = (context: Context, definition: DefinitionModel, textOf: Text): string => {
  const { narrows, properties, items, values, variants, tag } = definition;
  if (narrows !== undefined) return narrowedText(context, narrows, definition.rules, textOf);
  if (properties !== undefined) return ["{", ...Object.entries(properties).map(([name, property]) => `  ${key(name)}${property.required ? "" : "?"}: ${textOf(context, property.type)};`), "}"].join("\n");
  if (items !== undefined) return listOf(textOf(context, items));
  if (values !== undefined) return `{ [key: string]: ${textOf(context, values)} }`;
  if (variants !== undefined && tag !== undefined) return `(${Object.entries(variants).map(([name, variant]) => `({ ${key(tag)}: ${quote(name)} } & ${textOf(context, variant.type)})`).join(" | ")})`;
  return textOf(context, { kind: definition.kind as "decimal" });
};

const shapeSchema = (context: Context, definition: DefinitionModel): string => {
  const { narrows, properties, items, values, variants, tag } = definition;
  if (narrows !== undefined) return schemaText(context, narrows);
  if (properties !== undefined) return `rt.object({ ${Object.entries(properties).map(([name, property]) => `${key(name)}: ${schemaText(context, property.type)}`).join(", ")} })`;
  if (items !== undefined) return `rt.list(${schemaText(context, items)})`;
  if (values !== undefined) return `rt.map(${schemaText(context, definition.keys ?? { kind: "string" })}, ${schemaText(context, values)})`;
  if (variants !== undefined && tag !== undefined) return `rt.unionByTag(${quote(tag)}, { ${Object.entries(variants).map(([name, variant]) => `${key(name)}: ${schemaText(context, variant.type)}`).join(", ")} })`;
  return schemaText(context, { kind: definition.kind as "decimal" });
};

const uncheckedType = (context: Context, name: string, definition: DefinitionModel): string => {
  const declared = `${uncheckedName(name)}${typeParameters(definition.typeParameters)}`;
  const type = shapeText(context, definition, uncheckedText);
  const label = `Partial<${brand(definition.urn)}>`;
  const generic = Object.keys(definition.typeParameters).length > 0;
  const { narrows, properties, items, values, variants } = definition;
  if (narrows !== undefined || variants !== undefined) return `export type ${declared} = ${type};`;
  if (properties !== undefined || values !== undefined) return generic ? `export interface ${declared} ${type}` : `export type ${declared} = ${type};`;
  if (generic && items !== undefined) return `export interface ${declared} extends Array<${uncheckedText(context, items)}>, ${label} {}`;
  return `export type ${declared} = ${type} & ${label};`;
};

const genericType = (context: Context, definition: DefinitionModel, declared: string, own: string, fields: string, type: string): string => {
  if (definition.properties !== undefined) return `export interface ${declared} extends ${fields}, ${own} {}`;
  if (definition.items !== undefined) return `export interface ${declared} extends Array<${typeText(context, definition.items)}>, ${own} {}`;
  if (definition.values !== undefined) return `export interface ${declared} extends ${own} ${type}`;
  return `export type ${declared} = ${type} & ${own};`;
};

export const emitDefinition = (context: Context, name: string, definition: DefinitionModel): string[] => {
  const parameters = Object.keys(definition.typeParameters);
  const type = shapeText(context, definition, typeText);
  const schema = shapeSchema(context, definition);
  const checks = definition.rules.map((use) => ruleCheckText(context, use));
  const Name = pascal(name);
  const declared = typeParameters(definition.typeParameters);
  const generics = parameters.length === 0 ? "" : `<${parameters.map(pascal).join(", ")}>`;
  const result = `${Name}${generics}`;
  const body = `rt.define<${result}>(${[quote(definition.urn), schema, ...checks].join(", ")})`;
  const value =
    parameters.length === 0
      ? `export const ${schemaName(name, false)}: v.GenericSchema<unknown, ${Name}> = ${body};`
      : `export const ${schemaName(name, true)} = ${declared}(${parameters.map((parameter) => localName(context, parameter)).map((argument, index) => `${new RegExp(`\\b${argument}\\b`).test(schema) ? "" : "_"}${argument}: v.GenericSchema<unknown, ${pascal(parameters[index] ?? "")}>`).join(", ")}): v.GenericSchema<unknown, ${result}> =>\n  ${body};`;
  const branded = `${Name}${declared}`;
  const own = brand(definition.urn);
  const fields = `${fieldsName(name)}${generics}`;
  const types = [
    ...(definition.properties === undefined ? [] : [`export type ${fieldsName(name)}${declared} = ${type};`, "", ...doc(definition)]),
    parameters.length > 0 ? genericType(context, definition, branded, own, fields, type) : `export type ${branded} = ${definition.properties === undefined ? type : fields} & ${own};`,
  ];
  return [...doc(definition), ...types, "", uncheckedDoc(definition), uncheckedType(context, name, definition), "", ...doc(definition), value];
};

const references = (type: TypeModel | undefined): string[] => {
  if (type === undefined) return [];
  if ("ref" in type) return [type.ref, ...Object.values(type.arguments).flatMap(references)];
  return [];
};

const uses = (definition: DefinitionModel): string[] => [
  ...references(definition.narrows),
  ...Object.values(definition.properties ?? {}).flatMap((property) => references(property.type)),
  ...references(definition.items),
  ...references(definition.keys),
  ...references(definition.values),
  ...Object.values(definition.variants ?? {}).flatMap((variant) => references(variant.type)),
];

export const inOrder = (model: DomainModel): [string, DefinitionModel][] => {
  const order: [string, DefinitionModel][] = [];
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

const message = (parts: RuleModel["failureMessage"]): string => `[${parts.map((part) => (typeof part === "string" ? quote(part) : `{ parameter: ${quote(part.parameter)} }`)).join(", ")}]`;

export const emitRule = (name: string, rule: RuleModel): string[] => [
  ...doc(rule),
  `export const ${ruleName(name)}: rt.Rule = {`,
  `  urn: ${quote(rule.urn)},`,
  `  severity: ${quote(rule.severity)},`,
  `  message: ${message(rule.failureMessage)},`,
  `  fix: ${message(rule.fix)},`,
  "};",
];
