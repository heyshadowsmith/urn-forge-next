import { NONE, isRecord } from "./problem.ts";
import { Decimal, valueOf } from "../contracts/runtime.ts";

export type Scope = Map<string, InferredType>;

export interface InferredType {
  kind: string;
  kinds: string[];
  name: string;
  args: Scope;
}

export type FindPart = (urn: string) => unknown;

const ANY = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const PRIMS = ["boolean", "decimal", "string"];
const REQUIRED = "urn:urn-smith:core:rule:required-properties";

export const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
export const keys = (value: unknown): string[] => (value === NONE ? [] : Object.keys(isRecord(value) ? value : {}));

const typed = (kind: string, name = "", args: Scope = new Map()): InferredType => ({ kind, kinds: [kind], name, args });

const UNKNOWN: InferredType = { ...typed("unknown"), kinds: [] };

export const scopeOf = (part: unknown, kind: "parameter" | "variable"): Scope =>
  new Map(entries(valueOf(part, "type-parameters")).map(([name, kinds]) => [name, { ...typed(kind, name), kinds: Array.isArray(kinds) ? kinds.map((each) => String(each)) : ANY }]));

export const requiredOf = (part: unknown): string[] => {
  const uses = valueOf(part, "rules");
  return (Array.isArray(uses) ? uses : []).flatMap((use) => (valueOf(valueOf(use, REQUIRED), "properties") ?? []) as string[]);
};

export const matches = (pattern: InferredType, type: InferredType, bound: Scope): boolean => {
  if (pattern.kind === "unknown" || type.kind === "unknown") return true;
  if (pattern.kind !== "variable") return pattern.kind === type.kind && pattern.name === type.name && [...pattern.args].every(([name, arg]) => matches(arg, type.args.get(name)!, bound));
  const known = bound.get(pattern.name);
  if (known !== undefined) return matches(known, type, bound);
  bound.set(pattern.name, type);
  return type.kinds.every((kind) => pattern.kinds.includes(kind));
};

export const createTypes = (find: FindPart) => {
  const typeOf = (expression: unknown, scope: Scope, visiting: string[] = []): InferredType => {
    if (typeof expression === "string") return scope.get(expression) ?? (PRIMS.includes(expression) ? typed(expression) : definition(expression, new Map(), visiting));
    const [found = UNKNOWN] = entries(expression).map(([urn, given]) => definition(urn, new Map(entries(given).map(([name, type]) => [name, typeOf(type, scope, visiting)])), visiting));
    return found;
  };

  const definition = (urn: string, given: Scope, visiting: string[] = []): InferredType => {
    if (visiting.includes(urn)) return UNKNOWN;
    const part = find(urn);
    const scope: Scope = new Map(keys(valueOf(part, "type-parameters")).map((name) => [name, given.get(name) ?? UNKNOWN]));
    const kind = valueOf(part, "type");
    const inner = (field: string): InferredType => typeOf(valueOf(part, field), scope, [...visiting, urn]);
    if (kind === "object" || kind === "union") return typed(kind, urn, scope);
    if (kind === "array") return typed(kind, "", new Map([["items", inner("items")]]));
    if (kind === "map") return typed(kind, "", new Map([["items", inner("values")]]));
    return inner("type");
  };

  const members = (type: InferredType, field: string): Scope => new Map(entries(valueOf(find(type.name), field)).map(([name, member]) => [name, typeOf(member, type.args)]));

  const mismatches = (wanted: InferredType, value: unknown, at: string, bound: Scope): string[] => {
    const type = bound.get(wanted.name) ?? wanted;
    if (type.kind === "decimal") return value instanceof Decimal ? [] : [at];
    if (type.kind === "string" || type.kind === "boolean") return typeof value === type.kind ? [] : [at];
    if (type.kind === "array" || type.kind === "map") {
      if (value === NONE) return [];
      const fits = type.kind === "array" ? Array.isArray(value) : isRecord(value);
      return fits ? Object.entries(value as object).flatMap(([key, item]) => mismatches(type.args.get("items")!, item, `${at}/${key}`, bound)) : [at];
    }
    if (type.kind !== "object") return [];
    if (!isRecord(value)) return [at];
    const properties = members(type, "properties");
    const found = Object.entries(value).flatMap(([key, item]) => {
      const property = properties.get(key);
      return property === undefined ? [`${at}/${key}`] : mismatches(property, item, `${at}/${key}`, bound);
    });
    return requiredOf(find(type.name)).every((name) => Object.hasOwn(value, name)) ? found : [...found, at];
  };

  return { typeOf, definition, members, mismatches };
};
