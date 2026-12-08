import { Decimal } from "./decimal.ts";

export interface Problem {
  path: string;
  rule: string;
  message: string;
}

export type Rule<T> = (value: T, path: string) => Problem[];

export type Definition =
  | { kind: "string"; rules: Rule<string>[] }
  | { kind: "boolean" }
  | { kind: "decimal" }
  | { kind: "object"; properties: Record<string, string>; required: string[]; rules: Rule<Record<string, unknown>>[] }
  | { kind: "map"; keys: string; values: string; rules: Rule<Record<string, unknown>>[] }
  | { kind: "array"; items: string; rules: Rule<unknown[]>[] }
  | { kind: "union"; variants: Partial<Record<"string" | "number" | "boolean" | "array" | "object", string>> };

export const LANGUAGE = "urn:urn-forge:contract-language";
export const EMPTY = "none";
export const STANDARD = "urn:urn-forge:standard:rule";

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Decimal);

const jsonType = (value: unknown): "string" | "number" | "boolean" | "array" | "object" | "other" => {
  if (Array.isArray(value)) return "array";
  if (value instanceof Decimal) return "number";
  if (isRecord(value)) return "object";
  const type = typeof value;
  return type === "string" || type === "number" || type === "boolean" ? type : "other";
};

export const checkValue = (language: Record<string, Definition>, name: string, value: unknown, path: string): Problem[] => {
  const definition = language[name];
  if (definition === undefined) return [];
  const wrongKind = [{ path, rule: `${LANGUAGE}:definition:${name}`, message: `Must be a value of ${name}` }];
  const inner = (type: string, item: unknown, at: string): Problem[] => checkValue(language, type, item, at);
  switch (definition.kind) {
    case "string":
      return typeof value === "string" ? definition.rules.flatMap((rule) => rule(value, path)) : wrongKind;
    case "boolean":
      return typeof value === "boolean" ? [] : wrongKind;
    case "decimal":
      return value instanceof Decimal ? [] : wrongKind;
    case "union": {
      const type = jsonType(value);
      const variant = type === "other" ? undefined : definition.variants[type];
      return variant === undefined ? wrongKind : inner(variant, value, path);
    }
    case "array": {
      const items = value === EMPTY ? [] : value;
      return Array.isArray(items) ? [...definition.rules.flatMap((rule) => rule(items, path)), ...items.flatMap((item, index) => inner(definition.items, item, `${path}/${index}`))] : wrongKind;
    }
    case "map": {
      const entries = value === EMPTY ? {} : value;
      if (!isRecord(entries)) return wrongKind;
      return [
        ...definition.rules.flatMap((rule) => rule(entries, path)),
        ...Object.entries(entries).flatMap(([key, item]) => [...inner(definition.keys, key, `${path}/${key}`), ...inner(definition.values, item, `${path}/${key}`)]),
      ];
    }
    case "object": {
      if (!isRecord(value)) return wrongKind;
      const fields = Object.keys(definition.properties);
      return [
        ...definition.required.filter((field) => !(field in value)).map((field) => ({ path: `${path}/${field}`, rule: `${STANDARD}:required`, message: `Must have ${field}` })),
        ...Object.keys(value)
          .filter((key) => !fields.includes(key))
          .map((key) => ({ path: `${path}/${key}`, rule: `${LANGUAGE}:definition:${name}`, message: `Must not have ${key}` })),
        ...Object.entries(definition.properties).flatMap(([field, type]) => (field in value ? inner(type, value[field], `${path}/${field}`) : [])),
        ...definition.rules.flatMap((rule) => rule(value, path)),
      ];
    }
  }
};
