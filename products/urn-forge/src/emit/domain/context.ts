import type { DefinitionIr, DomainModel, Kind, OperationIr, RuleIr, RuleUseIr, TypeIr, ValueIr } from "../../model/model.ts";
import { camel, partName, pascal } from "./names.ts";

export interface Context {
  model: DomainModel;
  byUrn: Map<string, DomainModel>;
  aliases: Map<string, string>;
  used: Set<string>;
  pending: Set<string>;
}

const RESERVED = new Set(
  "await break case catch class const continue debugger default delete do else enum export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof var void while with yield".split(" "),
);

export const quote = (text: string): string => JSON.stringify(text);

export const key = (name: string): string => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : quote(name));

export const escaped = (name: string): string => (RESERVED.has(name) ? `${name}_` : name);

const line = (text: string): string => text.replace(/\s+/g, " ").replaceAll("*/", "*\\/").trim();

export const doc = (part: { urn: string; description: string; intent: string; deprecated: boolean }, indent = ""): string[] =>
  ["/**", ` * ${line(part.description)}`, " *", ` * @intent ${line(part.intent)}`, ` * @see ${part.urn}`, ...(part.deprecated ? [" * @deprecated"] : []), " */"].map((text) => `${indent}${text}`);

export const prefix = (context: Context, urn: string): string => {
  const { contract, domain } = partName(urn);
  if (contract === context.model.contract.urn) return "";
  context.used.add(contract);
  return `${context.aliases.get(contract) ?? camel(domain)}.`;
};

export const definitionOf = (context: Context, urn: string): DefinitionIr | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.definitions[name];
};

export const ruleOf = (context: Context, urn: string): RuleIr | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.rules[name];
};

export const operationOf = (context: Context, urn: string): OperationIr | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.operations[name];
};

export const ordered = (context: Context, urn: string, values: Record<string, TypeIr>): TypeIr[] =>
  Object.keys(definitionOf(context, urn)?.typeParameters ?? {}).map((parameter) => values[parameter] ?? { open: "any" });

const generic = (context: Context, urn: string): boolean => Object.keys(definitionOf(context, urn)?.typeParameters ?? {}).length > 0;

const schemaName = (context: Context, urn: string): string => {
  const { name } = partName(urn);
  return `${prefix(context, urn)}${generic(context, urn) ? `${camel(name)}Schema` : `${pascal(name)}Schema`}`;
};

export const listOf = (text: string): string => (/^[\w.]+$/.test(text) ? `${text}[]` : `(${text})[]`);

const named = (context: Context, type: { ref: string; arguments: Record<string, TypeIr> }, suffix: string): string => {
  const values = ordered(context, type.ref, type.arguments);
  return `${prefix(context, type.ref)}${pascal(partName(type.ref).name)}${suffix}${values.length === 0 ? "" : `<${values.map((value) => typeText(context, value)).join(", ")}>`}`;
};

export const typeText = (context: Context, type: TypeIr): string => {
  if ("kind" in type) return type.kind === "decimal" ? "rt.Decimal" : type.kind;
  if ("ref" in type) return named(context, type, "");
  if ("parameter" in type) return pascal(type.parameter);
  if ("function" in type) {
    const takes = Object.entries(type.function.takes).map(([name, value]) => `${key(name)}: ${typeText(context, value)}`);
    return `(input: { ${takes.join("; ")} }) => ${typeText(context, type.function.gives)}`;
  }
  if ("list" in type) return listOf(typeText(context, type.list));
  if ("map" in type) return `Record<string, ${typeText(context, type.map)}>`;
  return "unknown";
};

export const fieldsText = (context: Context, type: TypeIr): string =>
  "ref" in type && definitionOf(context, type.ref)?.properties !== undefined ? named(context, type, "Fields") : typeText(context, type);

const KIND_TYPES: Record<Kind, string> = { boolean: "boolean", decimal: "rt.Decimal", string: "string", object: "object", array: "unknown[]", map: "Record<string, unknown>", union: "unknown" };

export const typeParameters = (parameters: Record<string, Kind[] | "any">): string => {
  const entries = Object.entries(parameters);
  if (entries.length === 0) return "";
  return `<${entries.map(([name, kinds]) => (kinds === "any" ? pascal(name) : `${pascal(name)} extends ${kinds.map((kind) => KIND_TYPES[kind]).join(" | ")}`)).join(", ")}>`;
};

const PRIMITIVE_SCHEMAS = { boolean: "rt.boolean()", decimal: "rt.decimal()", string: "rt.string()" };

export const schemaText = (context: Context, type: TypeIr): string => {
  if ("kind" in type) return PRIMITIVE_SCHEMAS[type.kind];
  if ("ref" in type) {
    const values = ordered(context, type.ref, type.arguments);
    const text = `${schemaName(context, type.ref)}${values.length === 0 ? "" : `(${values.map((value) => schemaText(context, value)).join(", ")})`}`;
    return context.pending.has(type.ref) ? `v.lazy(() => ${text})` : text;
  }
  if ("parameter" in type) return camel(type.parameter);
  if ("function" in type) return "rt.fn()";
  if ("list" in type) return `rt.list(${schemaText(context, type.list)})`;
  if ("map" in type) return `rt.map(rt.string(), ${schemaText(context, type.map)})`;
  return "v.unknown()";
};

export const valueText = (value: ValueIr): string => {
  if ("decimal" in value) return `rt.Decimal.of(${quote(value.decimal)})`;
  if ("string" in value) return quote(value.string);
  if ("boolean" in value) return String(value.boolean);
  if ("list" in value) return `[${value.list.map(valueText).join(", ")}]`;
  const entries = Object.entries(value.map).map(([name, item]) => `${key(name)}: ${valueText(item)}`);
  return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
};

export const operationName = (context: Context, urn: string): string => `${prefix(context, urn)}${escaped(camel(partName(urn).name))}`;

export const ruleCheckText = (context: Context, use: RuleUseIr, place: "value" | "input" | "output" = "value"): string => {
  const rule = ruleOf(context, use.rule);
  const check = rule === undefined ? "undefined" : operationName(context, rule.check);
  const entries = Object.entries(use.arguments).map(([name, item]) => `${key(name)}: ${valueText(item)}`);
  const values = place === "output" ? [...entries, "input"] : entries;
  const name = `${prefix(context, use.rule)}${camel(partName(use.rule).name)}Rule`;
  return `rt.ruleCheck(${[name, check, values.length === 0 ? "{}" : `{ ${values.join(", ")} }`, ...(place === "value" ? [] : [quote(place)])].join(", ")})`;
};
