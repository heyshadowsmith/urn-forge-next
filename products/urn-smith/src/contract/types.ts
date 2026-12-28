import { NONE, isRecord } from "./problem.ts";
import { Decimal, valueOf } from "../contracts/runtime.ts";

export type Scope = Map<string, InferredType>;

export interface InferredType {
  kind: string;
  kinds: string[];
  name: string;
  args: Scope;
}

export interface Mismatch {
  at: string;
  message: string;
}

export type FindPart = (urn: string) => unknown;

const ANY = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const PRIMS = ["boolean", "decimal", "string"];
const NEEDS = new Map([
  ["decimal", "Must be a decimal"],
  ["string", "Must be a string"],
  ["boolean", "Must be true or false"],
  ["array", "Must be a list"],
  ["map", "Must be a map"],
  ["object", "Must be a map with the properties of an object"],
]);
const REQUIRED = "urn:urn-smith:core:rule:required-properties";

export const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
export const keys = (value: unknown): string[] => (value === NONE ? [] : Object.keys(isRecord(value) ? value : {}));

const typed = (kind: string, name = "", args: Scope = new Map()): InferredType => ({ kind, kinds: [kind], name, args });

const UNKNOWN: InferredType = { ...typed("unknown"), kinds: [] };

export const scopeOf = (part: unknown, kind: "parameter" | "variable"): Scope =>
  new Map(entries(valueOf(part, "type-parameters")).map(([name, kinds]) => [name, { ...typed(kind, name), kinds: Array.isArray(kinds) ? kinds.map((each) => String(each)) : ANY }]));

export const requiredOf = (part: unknown): string[] => {
  const uses = valueOf(part, "rules");
  return (Array.isArray(uses) ? uses : []).flatMap((use) => {
    const names = valueOf(valueOf(use, REQUIRED), "properties");
    return Array.isArray(names) ? names.map((name) => String(name)) : [];
  });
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

  const mismatches = (wanted: InferredType, value: unknown, at: string, bound: Scope): Mismatch[] => {
    const type = bound.get(wanted.name) ?? wanted;
    if (type.kind === "decimal") return value instanceof Decimal ? [] : [{ at, message: NEEDS.get("decimal")! }];
    if (type.kind === "string" || type.kind === "boolean") return typeof value === type.kind ? [] : [{ at, message: NEEDS.get(type.kind)! }];
    if (type.kind === "array" || type.kind === "map") {
      if (value === NONE) return [];
      const fits = type.kind === "array" ? Array.isArray(value) : isRecord(value);
      return fits ? Object.entries<unknown>(Object(value)).flatMap(([key, item]) => mismatches(type.args.get("items")!, item, `${at}/${key}`, bound)) : [{ at, message: NEEDS.get(type.kind)! }];
    }
    if (type.kind !== "object") return [];
    if (!isRecord(value)) return [{ at, message: NEEDS.get("object")! }];
    const properties = members(type, "properties");
    const found = Object.entries(value).flatMap(([key, item]) => {
      const property = properties.get(key);
      return property === undefined ? [{ at: `${at}/${key}`, message: `Must be one of the properties ${[...properties.keys()].join(", ")}` }] : mismatches(property, item, `${at}/${key}`, bound);
    });
    const missing = requiredOf(find(type.name)).filter((name) => !Object.hasOwn(value, name));
    return missing.length === 0 ? found : [...found, { at, message: `Must have ${missing.join(", ")}` }];
  };

  return { typeOf, definition, members, mismatches };
};
