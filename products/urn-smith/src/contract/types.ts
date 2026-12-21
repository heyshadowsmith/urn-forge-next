import { NONE, isRecord } from "./problem.ts";
import { Decimal, valueOf } from "../contracts/runtime.ts";

export type Kinds = string[] | "any";

export type InferredType =
  | { k: "prim"; name: string }
  | { k: "list"; item: InferredType }
  | { k: "map"; value: InferredType }
  | { k: "def"; urn: string; kind: string; args: Record<string, InferredType> }
  | { k: "fn"; takes: Record<string, InferredType>; gives: InferredType }
  | { k: "param"; name: string; kinds: Kinds }
  | { k: "var"; id: number; kinds: Kinds }
  | { k: "unknown" };

export type FindPart = (urn: string) => Record<string, unknown> | undefined;

export interface Mismatch {
  path: string;
  name: boolean;
}

export const CORE = "urn:urn-smith:core";
export const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;
export const UNKNOWN: InferredType = { k: "unknown" };
const PRIMS = ["boolean", "decimal", "string"];
const REQUIRED = `${CORE}:rule:required-properties`;
const DEPTH = 64;

export const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
export const keys = (value: unknown): string[] => (value === NONE ? [] : Object.keys(isRecord(value) ? value : {}));
export const kindsOf = (value: unknown): Kinds => (Array.isArray(value) ? value.map((item) => String(item)) : "any");
export const typeIn = (types: Record<string, InferredType>, name: string): InferredType | undefined => new Map(Object.entries(types)).get(name);

export const createTypes = (find: FindPart) => {
  let fresh = 0;
  let bound = new Map<number, InferredType>();

  const reset = (): void => {
    bound = new Map();
  };

  const variable = (kinds: Kinds): InferredType => ({ k: "var", id: fresh++, kinds });

  const prune = (type: InferredType): InferredType => {
    let current = type;
    while (current.k === "var" && bound.has(current.id)) current = bound.get(current.id) ?? UNKNOWN;
    return current;
  };

  const typeOf = (expression: unknown, scope: Record<string, InferredType>, depth = 0): InferredType => {
    if (depth > DEPTH) return UNKNOWN;
    if (typeof expression === "string") {
      const named = typeIn(scope, expression);
      if (named !== undefined) return named;
      if (PRIMS.includes(expression)) return { k: "prim", name: expression };
      return URN.test(expression) ? definition(expression, {}, depth) : UNKNOWN;
    }
    const [[name, given] = ["", undefined]] = entries(expression);
    if (name === "function" && isRecord(given)) {
      return { k: "fn", takes: Object.fromEntries(entries(valueOf(given, "takes")).map(([key, type]) => [key, typeOf(type, scope, depth + 1)])), gives: typeOf(valueOf(given, "gives"), scope, depth + 1) };
    }
    if (!URN.test(name)) return UNKNOWN;
    return definition(name, Object.fromEntries(entries(given).map(([key, type]) => [key, typeOf(type, scope, depth + 1)])), depth);
  };

  const definition = (urn: string, args: Record<string, InferredType>, depth: number): InferredType => {
    const part = find(urn);
    if (part === undefined) return UNKNOWN;
    const scope = Object.fromEntries(keys(valueOf(part, "type-parameters")).map((name) => [name, typeIn(args, name) ?? UNKNOWN]));
    const kind = valueOf(part, "type");
    if (kind === "object" || kind === "union") return { k: "def", urn, kind, args: scope };
    if (kind === "array") return { k: "list", item: typeOf(valueOf(part, "items"), scope, depth + 1) };
    if (kind === "map") return { k: "map", value: typeOf(valueOf(part, "values"), scope, depth + 1) };
    return typeOf(kind, scope, depth + 1);
  };

  const members = (type: InferredType & { k: "def" }, field: string): Map<string, InferredType> => new Map(entries(valueOf(find(type.urn), field)).map(([name, member]) => [name, typeOf(member, type.args)]));

  const requiredOf = (rules: unknown): string[] =>
    (Array.isArray(rules) ? rules : []).flatMap((use) => {
      const names = valueOf(valueOf(use, REQUIRED), "properties");
      return Array.isArray(names) ? names.map((item) => String(item)) : [];
    });

  const required = (type: InferredType & { k: "def" }): string[] => requiredOf(valueOf(find(type.urn), "rules"));

  const kindOf = (type: InferredType): string => {
    if (type.k === "prim") return type.name;
    if (type.k === "list") return "array";
    if (type.k === "map") return "map";
    if (type.k === "def") return type.kind;
    return "function";
  };

  const allows = (kinds: Kinds, type: InferredType): boolean => {
    if (kinds === "any" || type.k === "unknown") return true;
    if (type.k === "param" || type.k === "var") return type.kinds !== "any" && type.kinds.every((kind) => kinds.includes(kind));
    return kinds.includes(kindOf(type));
  };

  const occurs = (id: number, type: InferredType): boolean => {
    const t = prune(type);
    if (t.k === "var") return t.id === id;
    if (t.k === "list") return occurs(id, t.item);
    if (t.k === "map") return occurs(id, t.value);
    if (t.k === "def") return Object.values(t.args).some((arg) => occurs(id, arg));
    if (t.k === "fn") return [...Object.values(t.takes), t.gives].some((arg) => occurs(id, arg));
    return false;
  };

  const bind = (variable: InferredType & { k: "var" }, type: InferredType): boolean => {
    if (type.k === "var") {
      if (type.id === variable.id) return true;
      const kinds = variable.kinds === "any" ? type.kinds : type.kinds === "any" ? variable.kinds : variable.kinds.filter((kind) => (type.kinds as string[]).includes(kind));
      if (kinds !== "any" && kinds.length === 0) return false;
      const merged = { k: "var" as const, id: fresh++, kinds };
      bound.set(type.id, merged);
      bound.set(variable.id, merged);
      return true;
    }
    if (!allows(variable.kinds, type) || occurs(variable.id, type)) return false;
    bound.set(variable.id, type);
    return true;
  };

  const unify = (wanted: InferredType, given: InferredType): boolean => {
    const a = prune(wanted);
    const b = prune(given);
    if (a.k === "unknown" || b.k === "unknown") return true;
    if (a.k === "var") return bind(a, b);
    if (b.k === "var") return bind(b, a);
    if (a.k === "param" || b.k === "param") return a.k === "param" && b.k === "param" && a.name === b.name;
    if (a.k === "prim") return b.k === "prim" && a.name === b.name;
    if (a.k === "list") return b.k === "list" && unify(a.item, b.item);
    if (a.k === "map") return b.k === "map" && unify(a.value, b.value);
    if (a.k === "def") return b.k === "def" && a.urn === b.urn && Object.entries(a.args).every(([name, arg]) => unify(arg, typeIn(b.args, name) ?? UNKNOWN));
    if (b.k !== "fn" || keys(a.takes).join() !== keys(b.takes).join()) return false;
    return Object.entries(a.takes).every(([name, arg]) => unify(arg, typeIn(b.takes, name) ?? UNKNOWN)) && unify(a.gives, b.gives);
  };

  const literal = (type: InferredType, value: unknown, at: string): Mismatch[] => {
    const t = prune(type);
    const fails = [{ path: at, name: false }];
    if (t.k === "unknown" || t.k === "var" || t.k === "param") return [];
    if (t.k === "prim") {
      const ok = (t.name === "decimal" && value instanceof Decimal) || (t.name === "string" && typeof value === "string") || (t.name === "boolean" && typeof value === "boolean");
      return ok ? [] : fails;
    }
    if (t.k === "list") {
      if (value === NONE) return [];
      return Array.isArray(value) ? value.flatMap((item, index) => literal(t.item, item, `${at}/${index}`)) : fails;
    }
    if (t.k === "map") {
      if (value === NONE) return [];
      return isRecord(value) ? Object.entries(value).flatMap(([key, item]) => literal(t.value, item, `${at}/${key}`)) : fails;
    }
    if (t.k === "def" && t.kind === "object") {
      if (!isRecord(value)) return fails;
      const properties = members(t, "properties");
      const found = Object.entries(value).flatMap(([key, item]) => {
        const wanted = properties.get(key);
        return wanted === undefined ? [{ path: `${at}/${key}`, name: true }] : literal(wanted, item, `${at}/${key}`);
      });
      return required(t).some((name) => !Object.hasOwn(value, name)) ? [...found, { path: at, name: true }] : found;
    }
    return t.k === "fn" ? fails : [];
  };

  return { reset, variable, prune, typeOf, members, required, requiredOf, kindOf, unify, literal };
};
