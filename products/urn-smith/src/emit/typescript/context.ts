import { conditionsOf, type DefinitionModel, type DomainModel, type TypeKind, type RuleModel, type RuleUseModel, type TypeModel, type ValueModel } from "../../model/model.ts";
import { camel, fieldsName, functionName, partName, pascal, ruleName, schemaName, uncheckedName } from "./names.ts";

export interface Context {
  model: DomainModel;
  byUrn: Map<string, DomainModel>;
  aliases: Map<string, string>;
  used: Set<string>;
  pending: Set<string>;
  declared: Set<string>;
}

export const localName = (context: Context, name: string): string => {
  const text = camel(name);
  return context.declared.has(text) || [...context.aliases.values()].includes(text) ? `${text}_` : text;
};

export const quote = (text: string): string => JSON.stringify(text);

export const key = (name: string): string => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : quote(name));

const line = (text: string): string => text.replace(/\s+/g, " ").replaceAll("*/", "*\\/").trim();

export const doc = (part: { urn: string; description: string; intent: string; deprecated: boolean }, indent = "", tags: string[] = []): string[] =>
  ["/**", ` * ${line(part.description)}`, " *", ` * @intent ${line(part.intent)}`, ` * @see ${part.urn}`, ...tags.map((tag) => ` * ${line(tag)}`), ...(part.deprecated ? [" * @deprecated"] : []), " */"].map((text) => `${indent}${text}`);

export const uncheckedDoc = (part: { description: string }): string => `/** ${line(part.description)}, before URN Smith checks it */`;

const prefix = (context: Context, urn: string): string => {
  const { contract, domain } = partName(urn);
  if (contract === context.model.contract.urn) return "";
  context.used.add(contract);
  return `${context.aliases.get(contract) ?? camel(domain)}.`;
};

export const definitionOf = (context: Context, urn: string): DefinitionModel | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.definitions[name];
};

const ruleOf = (context: Context, urn: string): RuleModel | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.rules[name];
};

const ordered = (context: Context, urn: string, values: Record<string, TypeModel>): TypeModel[] =>
  Object.keys(definitionOf(context, urn)?.typeParameters ?? {}).map((parameter) => values[parameter] ?? { parameter });

const generic = (context: Context, urn: string): boolean => Object.keys(definitionOf(context, urn)?.typeParameters ?? {}).length > 0;

const schemaOf = (context: Context, urn: string): string => `${prefix(context, urn)}${schemaName(partName(urn).name, generic(context, urn))}`;

export const listOf = (text: string): string => (/^[\w.]+$/.test(text) ? `${text}[]` : `(${text})[]`);

const named = (context: Context, type: { ref: string; arguments: Record<string, TypeModel> }, name: (part: string) => string, text = typeText): string => {
  const values = ordered(context, type.ref, type.arguments);
  return `${prefix(context, type.ref)}${name(partName(type.ref).name)}${values.length === 0 ? "" : `<${values.map((value) => text(context, value)).join(", ")}>`}`;
};

export const typeText = (context: Context, type: TypeModel): string => {
  if ("kind" in type) return type.kind === "decimal" ? "rt.Decimal" : type.kind;
  if ("ref" in type) return named(context, type, pascal);
  return pascal(type.parameter);
};

export const uncheckedText = (context: Context, type: TypeModel): string => ("ref" in type ? named(context, type, uncheckedName, uncheckedText) : typeText(context, type));

export const fieldsText = (context: Context, type: TypeModel): string =>
  "ref" in type && definitionOf(context, type.ref)?.properties !== undefined ? named(context, type, fieldsName) : typeText(context, type);

const KIND_TYPES: Record<TypeKind, string> = { boolean: "boolean", decimal: "rt.Decimal", string: "string", object: "object", array: "unknown[]", map: "{ [key: string]: unknown }", union: "unknown" };

export const typeParameters = (parameters: Record<string, TypeKind[] | "any">): string => {
  const entries = Object.entries(parameters);
  if (entries.length === 0) return "";
  return `<${entries.map(([name, kinds]) => (kinds === "any" ? pascal(name) : `${pascal(name)} extends ${kinds.map((kind) => KIND_TYPES[kind]).join(" | ")}`)).join(", ")}>`;
};

const PRIMITIVE_SCHEMAS = { boolean: "rt.boolean()", decimal: "rt.decimal()", string: "rt.string()" };

export const schemaText = (context: Context, type: TypeModel, parameterText = (name: string): string => localName(context, name)): string => {
  if ("kind" in type) return PRIMITIVE_SCHEMAS[type.kind];
  if ("ref" in type) {
    const values = ordered(context, type.ref, type.arguments);
    const text = `${schemaOf(context, type.ref)}${values.length === 0 ? "" : `(${values.map((value) => schemaText(context, value, parameterText)).join(", ")})`}`;
    return context.pending.has(type.ref) ? `v.lazy(() => ${text})` : text;
  }
  return parameterText(type.parameter);
};

export const jsonText = (kinds: TypeKind[] | "any" | undefined): string => {
  if (kinds === undefined || kinds === "any" || kinds.includes("union")) return "rt.json()";
  const names = [...new Set(kinds.map((kind) => (kind === "map" ? "object" : kind)))];
  return `(rt.json(${names.map(quote).join(", ")}) as v.GenericSchema<unknown, ${kinds.map((kind) => KIND_TYPES[kind]).join(" | ")}>)`;
};

export const valueText = (value: ValueModel): string => {
  if ("decimal" in value) return `rt.Decimal.of(${quote(value.decimal)})`;
  if ("string" in value) return quote(value.string);
  if ("boolean" in value) return String(value.boolean);
  if ("list" in value) return `[${value.list.map(valueText).join(", ")}]`;
  const entries = Object.entries(value.map).map(([name, item]) => `${key(name)}: ${valueText(item)}`);
  return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
};

export const operationName = (context: Context, urn: string): string => `${prefix(context, urn)}${functionName(partName(urn).name)}`;

export const hasParsedForm = (context: Context, urn: string): boolean => {
  const { contract } = partName(urn);
  const model = contract === context.model.contract.urn ? context.model : context.byUrn.get(contract);
  if (model === undefined) return false;
  return Object.values(model.rules).some((rule) => rule.check === urn) || Object.values(model.operations).some((operation) => conditionsOf(operation).includes(urn));
};

export const parsedName = (context: Context, urn: string): string => `${operationName(context, urn)}${hasParsedForm(context, urn) ? "$" : ""}`;

export const ruleCheckText = (context: Context, use: RuleUseModel, place: "value" | "input" | "output" = "value"): string => {
  const rule = ruleOf(context, use.rule);
  const check = rule === undefined ? "undefined" : parsedName(context, rule.check);
  const entries = Object.entries(use.arguments).map(([name, item]) => `${key(name)}: ${valueText(item)}`);
  const values = place === "output" ? [...entries, "input"] : entries;
  const name = `${prefix(context, use.rule)}${ruleName(partName(use.rule).name)}`;
  return `rt.ruleCheck(${[name, check, values.length === 0 ? "{}" : `{ ${values.join(", ")} }`, ...(place === "value" ? [] : [quote(place)])].join(", ")})`;
};
