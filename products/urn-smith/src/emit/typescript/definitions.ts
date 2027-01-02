import type { DefinitionModel, DomainModel, RuleModel, RuleUseModel, TypeModel } from "../../model/model.ts";
import { byUrnOf, chainOf, definitionAt, refsIn, typesIn, usedFirst } from "../../model/find.ts";
import { partName } from "../../model/parts.ts";
import { requiredNames } from "../../model/required.ts";
import { angled, type Context, doc, key, listOf, localName, pairs, quote, ruleCheckText, schemaText, typeParameters, typeText, uncheckedDoc, uncheckedText } from "./context.ts";
import { fieldsName, pascal, ruleName, schemaName, uncheckedName } from "./names.ts";

const brand = (urn: string): string => `v.Brand<${quote(urn)}>`;
const label = (urn: string): string => `Partial<${brand(urn)}>`;

const ownBrand = (context: Context, { urn, kind, narrows, rules }: DefinitionModel): string => {
  if (kind !== "array") return ["object", "map", "union"].includes(kind) ? `rt.Checked<${quote(urn)}>` : brand(urn);
  const wider = narrows === undefined ? [] : chainOf(context.byUrn, narrows);
  return [{ rules }, ...wider].every((each) => each.rules.length === 0) ? label(urn) : brand(urn);
};

type Text = (context: Context, type: TypeModel) => string;

const narrowedText = (context: Context, narrows: TypeModel, rules: RuleUseModel[], textOf: Text): string => {
  const text = textOf(context, narrows);
  const known = chainOf(context.byUrn, narrows).flatMap((definition) => requiredNames(definition.rules));
  const added = requiredNames(rules).filter((name) => !known.includes(name));
  return added.length === 0 ? text : `${text} & Required<Pick<${text}, ${added.map(quote).join(" | ")}>>`;
};

const shapeText = (context: Context, definition: DefinitionModel, textOf: Text): string => {
  const { narrows, properties, items, values, variants, tag } = definition;
  if (narrows !== undefined) return narrowedText(context, narrows, definition.rules, textOf);
  if (properties !== undefined) return ["{", ...Object.entries(properties).map(([name, property]) => `  ${textOf === typeText ? "readonly " : ""}${key(name)}${property.required ? "" : "?"}: ${textOf(context, property.type)};`), "}"].join("\n");
  if (items !== undefined) return listOf(textOf(context, items));
  if (values !== undefined) return `{ ${textOf === typeText ? "readonly " : ""}[key: string]: ${textOf(context, values)} }`;
  if (variants !== undefined && tag !== undefined) return `(${Object.entries(variants).map(([name, variant]) => `({ ${key(tag)}: ${quote(name)} } & ${textOf(context, variant.type)})`).join(" | ")})`;
  return textOf(context, { kind: definition.kind as "decimal" });
};

const shapeSchema = (context: Context, definition: DefinitionModel): string => {
  const { narrows, properties, items, values, variants, tag } = definition;
  const schemasOf = (parts: Record<string, { type: TypeModel }>): string => `{ ${pairs(parts, ({ type }) => schemaText(context, type))} }`;
  if (narrows !== undefined) return schemaText(context, narrows);
  if (properties !== undefined) return `rt.object(${schemasOf(properties)})`;
  if (items !== undefined) return `rt.list(${schemaText(context, items)})`;
  if (values !== undefined) return `rt.map(${schemaText(context, definition.keys ?? { kind: "string" })}, ${schemaText(context, values)})`;
  if (variants !== undefined && tag !== undefined) return `rt.unionByTag(${quote(tag)}, ${schemasOf(variants)})`;
  return schemaText(context, { kind: definition.kind as "decimal" });
};

const uncheckedType = (context: Context, name: string, definition: DefinitionModel): string => {
  const declared = `${uncheckedName(name)}${typeParameters(definition.typeParameters)}`;
  const type = shapeText(context, definition, uncheckedText);
  const generic = Object.keys(definition.typeParameters).length > 0;
  const { narrows, properties, items, values, variants } = definition;
  if (narrows !== undefined || variants !== undefined) return `export type ${declared} = ${type};`;
  if (properties !== undefined || values !== undefined) return generic ? `export interface ${declared} ${type}` : `export type ${declared} = ${type};`;
  if (generic && items !== undefined) return `export interface ${declared} extends ReadonlyArray<${uncheckedText(context, items)}>, ${label(definition.urn)} {}`;
  return `export type ${declared} = ${type} & ${label(definition.urn)};`;
};

const genericType = (context: Context, definition: DefinitionModel, declared: string, own: string, fields: string, type: string): string => {
  if (definition.properties !== undefined) return `export interface ${declared} extends ${fields}, ${own} {}`;
  if (definition.items !== undefined) return `export interface ${declared} extends ReadonlyArray<${typeText(context, definition.items)}>, ${own} {}`;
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
  const generics = angled(parameters.map(pascal));
  const result = `${Name}${generics}`;
  const body = `rt.define<${result}>(${[quote(definition.urn), schema, ...checks].join(", ")})`;
  const value =
    parameters.length === 0
      ? `export const ${schemaName(name, false)}: v.GenericSchema<unknown, ${Name}> = ${body};`
      : `export const ${schemaName(name, true)} = ${declared}(${parameters.map((parameter) => localName(context, parameter)).map((argument, index) => `${new RegExp(`\\b${argument}\\b`).test(schema) ? "" : "_"}${argument}: v.GenericSchema<unknown, ${pascal(parameters[index] ?? "")}>`).join(", ")}): v.GenericSchema<unknown, ${result}> =>\n  ${body};`;
  const branded = `${Name}${declared}`;
  const own = ownBrand(context, definition);
  const fields = `${fieldsName(name)}${generics}`;
  const types = [
    ...(definition.properties === undefined ? [] : [`export type ${fieldsName(name)}${declared} = ${type};`, "", ...doc(definition)]),
    parameters.length > 0 ? genericType(context, definition, branded, own, fields, type) : `export type ${branded} = ${definition.properties === undefined ? type : fields} & ${own};`,
  ];
  return [...doc(definition), ...types, "", uncheckedDoc(definition), uncheckedType(context, name, definition), "", ...doc(definition), value];
};

export const inOrder = (model: DomainModel): [string, DefinitionModel][] => {
  const own = byUrnOf([model]);
  const usedIn = (definition: DefinitionModel): DefinitionModel[] => typesIn(definition).flatMap(refsIn).flatMap((urn) => definitionAt(own, urn) ?? []);
  return usedFirst(Object.values(model.definitions), usedIn).map((definition) => [partName(definition.urn).name, definition]);
};

const message = (parts: RuleModel["failureMessage"]): string => `[${parts.map((part) => (typeof part === "string" ? quote(part) : `{ parameter: ${quote(part.parameter)} }`)).join(", ")}]`;

export const emitRule = (name: string, rule: RuleModel): string[] => [
  ...doc(rule),
  `export const ${ruleName(name)}: rt.Rule = {`,
  `  urn: ${quote(rule.urn)},`,
  `  severity: ${quote(rule.severity)},`,
  `  message: ${message(rule.failureMessage)},`,
  "};",
];
