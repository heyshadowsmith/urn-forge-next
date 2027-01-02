import { NONE, isRecord, type PlacedMessage, type ProblemWithoutSeverity } from "./problem.ts";
import { Decimal, valueOf } from "../contracts/runtime.ts";
import { KINDS } from "../model/model.ts";
import { partName, REQUIRED } from "../model/parts.ts";
import { PLAIN_KINDS } from "./vocabulary.ts";

export type Scope = Map<string, InferredType>;

export interface InferredType {
  kind: string;
  kinds: string[];
  name: string;
  args: Scope;
}

export type FindPart = (urn: string) => unknown;
export type Resolve = (urn: string, section: string, path: string) => { problems: ProblemWithoutSeverity[]; part?: unknown };

const NEEDS = new Map<string, [message: string, fits: (value: unknown) => boolean]>([
  ["decimal", ["Must be a decimal", (value) => value instanceof Decimal]],
  ["string", ["Must be a string", (value) => typeof value === "string"]],
  ["boolean", ["Must be true or false", (value) => typeof value === "boolean"]],
  ["array", ["Must be a list", (value) => value === NONE || Array.isArray(value)]],
  ["map", ["Must be a map", (value) => value === NONE || isRecord(value)]],
  ["object", ["Must be a map with the properties of an object", isRecord]],
]);

export const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
export const keys = (value: unknown): string[] => entries(value).map(([key]) => key);
export const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
export const textsOf = (value: unknown): string[] => list(value).map((each) => String(each));

const typed = (kind: string, name = "", args: Scope = new Map()): InferredType => ({ kind, kinds: [kind], name, args });

const UNKNOWN: InferredType = { ...typed("unknown"), kinds: [] };

export const scopeOf = (part: unknown, kind: "parameter" | "variable"): Scope =>
  new Map(entries(valueOf(part, "type-parameters")).map(([name, kinds]) => [name, { ...typed(kind, name), kinds: Array.isArray(kinds) ? kinds.map((each) => String(each)) : [...KINDS] }]));

export const at = (file: unknown, path: readonly string[]): unknown => path.reduce((holder, key) => (Array.isArray(holder) ? list(holder)[Number(key)] : valueOf(holder, key)), file);
export const headOf = (type: unknown): string => String(isRecord(type) ? keys(type)[0] : type);

export const partIn = (contractOf: (urn: string) => unknown, urn: string): unknown => {
  const { contract, section, name } = partName(urn);
  return valueOf(valueOf(contractOf(contract), `${section}s`), name);
};

export const outputsOf = (operation: unknown): { name: string; fields: unknown; path: string }[] =>
  list(valueOf(operation, "outputs")).flatMap((output, index) => entries(output).map(([name, fields]) => ({ name, fields, path: `outputs/${String(index)}/${name}` })));

export const usesIn = (part: unknown): { urn: string; given: unknown; path: string }[] =>
  list(valueOf(part, "rules")).flatMap((use, index) => entries(use).map(([urn, given]) => ({ urn, given, path: `rules/${String(index)}/${urn}` })));

export const requiredOf = (part: unknown): string[] =>
  list(valueOf(part, "rules")).flatMap((use) => textsOf(valueOf(valueOf(use, REQUIRED), "properties")));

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
    if (typeof expression === "string") return scope.get(expression) ?? (PLAIN_KINDS.includes(expression) ? typed(expression) : definition(expression, new Map(), visiting));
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

  const mismatches = (wanted: InferredType, value: unknown, at: string, bound: Scope): PlacedMessage[] => {
    const type = bound.get(wanted.name) ?? wanted;
    const needs = NEEDS.get(type.kind);
    if (needs === undefined) return [];
    const [message, fits] = needs;
    if (!fits(value)) return [{ path: at, message }];
    if (type.kind === "array" || type.kind === "map") return [...list(value).entries(), ...entries(value)].flatMap(([key, item]) => mismatches(type.args.get("items")!, item, `${at}/${key}`, bound));
    const properties = members(type, "properties");
    const found = entries(value).flatMap(([key, item]) => {
      const property = properties.get(key);
      return property === undefined ? [{ path: `${at}/${key}`, message: `Must be one of the properties ${[...properties.keys()].join(", ")}` }] : mismatches(property, item, `${at}/${key}`, bound);
    });
    const missing = requiredOf(find(type.name)).filter((name) => !keys(value).includes(name));
    return missing.length === 0 ? found : [...found, { path: at, message: `Must have ${missing.join(", ")}` }];
  };

  return { typeOf, definition, members, mismatches };
};
