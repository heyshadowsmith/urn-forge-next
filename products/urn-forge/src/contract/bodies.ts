import { EMPTY, isRecord, LANGUAGE, type Problem } from "./check.ts";
import { Decimal } from "../emit/domain/runtime.ts";
import { CORE, createTypes, entries, type Find, keys, kindsOf, type Type, UNKNOWN, URN } from "./types.ts";

interface Facts {
  has: Set<string>;
  variants: Map<string, string>;
}

export type Resolve = (urn: string, sort: string, path: string) => { problems: Problem[]; part?: unknown };
export type ResolveType = (parameters: string[], type: unknown, path: string) => Problem[];

const BOOLEAN: Type = { k: "prim", name: "boolean" };
const STRING: Type = { k: "prim", name: "string" };

const MESSAGES: Record<string, string> = {
  "body-form": "Must be a call, a path, a literal, a let or a function, each a map of one entry",
  "call-arguments": "Must give each required property of the input, and only properties of the input",
  "bound-name": "Must start at input or at a name that an enclosing let or function binds, and bind only new names",
  "known-property": "Must name a property of the value that the path reads",
  "type-match": "Must have the type that this place needs",
  "guarded-read": "Must read an optional property only after a has guard, and a variant only after a variant guard",
};

const only = (value: unknown, names: string[]): value is Record<string, unknown> => isRecord(value) && keys(value).length === names.length && names.every((name) => name in value);
const merge = (facts: Facts, more: Facts): Facts => ({ has: new Set([...facts.has, ...more.has]), variants: new Map([...facts.variants, ...more.variants]) });
const NO_FACTS: Facts = { has: new Set(), variants: new Map() };

export type RecordTypes = (operation: string, types: Map<string, Type>) => void;

export const checkBodies = (operations: Record<string, unknown>, find: Find, resolve: Resolve, resolveType: ResolveType, recordTypes?: RecordTypes): Problem[] => {
  const problems: Problem[] = [];
  const report = (path: string, rule: keyof typeof MESSAGES & string): void => {
    problems.push({ path, rule: `${LANGUAGE}:rule:${rule}`, message: MESSAGES[rule] ?? "" });
  };
  const { reset, variable, prune, typeOf, members, required, unify, literal: mismatches } = createTypes(find);

  let seen = new Map<string, Type>();
  const resolved = (type: Type): Type => {
    const current = prune(type);
    if (current.k === "list") return { k: "list", item: resolved(current.item) };
    if (current.k === "map") return { k: "map", value: resolved(current.value) };
    if (current.k === "def") return { ...current, args: Object.fromEntries(Object.entries(current.args).map(([name, arg]) => [name, resolved(arg)])) };
    if (current.k === "fn") return { k: "fn", takes: Object.fromEntries(Object.entries(current.takes).map(([name, arg]) => [name, resolved(arg)])), gives: resolved(current.gives) };
    return current;
  };

  const expect = (wanted: Type, given: Type, path: string): void => {
    if (!unify(wanted, given)) report(path, "type-match");
  };

  const read = (text: unknown, at: string, env: Map<string, Type>, facts: Facts, optionalEnd = false): { type: Type; optional: boolean } => {
    if (typeof text !== "string") {
      report(at, "body-form");
      return { type: UNKNOWN, optional: false };
    }
    const [root = "", ...names] = text.split(".");
    let type = env.get(root);
    if (type === undefined) {
      report(at, "bound-name");
      return { type: UNKNOWN, optional: false };
    }
    let prefix = root;
    let optional = false;
    for (const [index, name] of names.entries()) {
      let current = prune(type);
      if (current.k === "unknown") return { type: UNKNOWN, optional: false };
      if (current.k === "def" && current.kind === "union") {
        const variant = facts.variants.get(prefix);
        if (variant === undefined) {
          report(at, "guarded-read");
          return { type: UNKNOWN, optional: false };
        }
        current = prune(members(current, "variants")[variant] ?? UNKNOWN);
        if (current.k === "unknown") return { type: UNKNOWN, optional: false };
      }
      if (current.k !== "def" || current.kind !== "object" || !(name in members(current, "properties"))) {
        report(at, "known-property");
        return { type: UNKNOWN, optional: false };
      }
      prefix = `${prefix}.${name}`;
      optional = !required(current).includes(name);
      if (optional && !facts.has.has(prefix) && !(optionalEnd && index === names.length - 1)) {
        report(at, "guarded-read");
        return { type: UNKNOWN, optional: false };
      }
      type = members(current, "properties")[name] ?? UNKNOWN;
    }
    const last = prune(type);
    const variant = facts.variants.get(prefix);
    if (last.k === "def" && last.kind === "union" && variant !== undefined) type = members(last, "variants")[variant] ?? UNKNOWN;
    return { type, optional };
  };

  const pathOf = (node: unknown): string | undefined => (only(node, ["path"]) && typeof node["path"] === "string" ? node["path"] : undefined);

  const factsOf = (condition: unknown): Facts => {
    const [[head, args] = ["", undefined]] = entries(condition);
    if (!isRecord(args)) return NO_FACTS;
    if (head === `${CORE}:operation:has`) {
      const target = pathOf(args["value"]);
      return target === undefined ? NO_FACTS : { has: new Set([target]), variants: new Map() };
    }
    if (head === `${CORE}:operation:and`) return merge(factsOf(args["left"]), factsOf(args["right"]));
    if (head === `${CORE}:operation:equals`) {
      const [[inner, variant] = ["", undefined]] = entries(args["left"]);
      const target = inner === `${CORE}:operation:variant` && isRecord(variant) ? pathOf(variant["value"]) : undefined;
      const name = isRecord(args["right"]) && only(args["right"], ["string"]) ? args["right"]["string"] : undefined;
      if (target !== undefined && typeof name === "string") return { has: new Set(), variants: new Map([[target, name]]) };
    }
    return NO_FACTS;
  };

  const literal = (type: Type, value: unknown, at: string): void => {
    for (const mismatch of mismatches(type, value, at)) report(mismatch.path, mismatch.name ? "call-arguments" : "type-match");
  };

  const lambda = (node: Record<string, unknown>, fn: Type & { k: "fn" }, at: string, env: Map<string, Type>, facts: Facts): void => {
    const names = node["each"];
    if (!isRecord(names) || keys(names).join() !== keys(fn.takes).join()) {
      report(`${at}/each`, "call-arguments");
      return;
    }
    const inner = new Map(env);
    for (const [key, name] of Object.entries(names)) {
      if (typeof name !== "string" || inner.has(name)) {
        report(`${at}/each/${key}`, "bound-name");
        return;
      }
      inner.set(name, fn.takes[key] ?? UNKNOWN);
    }
    expect(fn.gives, body(node["gives"], `${at}/gives`, inner, facts), `${at}/gives`);
  };

  const argument = (wanted: Type, node: unknown, at: string, env: Map<string, Type>, facts: Facts): void => {
    const fn = prune(wanted);
    if (fn.k === "fn" && only(node, ["each", "gives"])) {
      seen.set(at, fn);
      lambda(node, fn, at, env, facts);
    } else expect(wanted, body(node, at, env, facts), at);
  };

  const special = (name: string, args: Record<string, unknown>, at: string, env: Map<string, Type>, facts: Facts, scope: Record<string, Type>): Type | undefined => {
    if (name === "has") {
      if (!only(args, ["value"]) || pathOf(args["value"]) === undefined) {
        report(at, "call-arguments");
        return BOOLEAN;
      }
      const target = read(pathOf(args["value"]), `${at}/value`, env, facts, true);
      seen.set(`${at}/value`, target.type);
      if (!target.optional) report(`${at}/value`, "call-arguments");
      return BOOLEAN;
    }
    if (name === "variant") {
      if (!only(args, ["value"])) {
        report(at, "call-arguments");
        return STRING;
      }
      const value = prune(body(args["value"], `${at}/value`, env, facts));
      if (value.k !== "unknown" && !(value.k === "def" && value.kind === "union")) report(`${at}/value`, "type-match");
      return STRING;
    }
    if (name === "make") {
      if (!only(args, ["definition", "properties"])) {
        report(at, "call-arguments");
        return UNKNOWN;
      }
      const resolved = resolveType(Object.keys(scope), args["definition"], `${at}/definition`);
      problems.push(...resolved);
      const made = prune(typeOf(args["definition"], scope));
      if (made.k !== "def" || made.kind !== "object") {
        if (made.k !== "unknown" && resolved.length === 0) report(`${at}/definition`, "type-match");
        return made;
      }
      const properties = members(made, "properties");
      const given = args["properties"] === EMPTY ? {} : args["properties"];
      for (const [key, node] of entries(given)) {
        const wanted = properties[key];
        if (wanted === undefined) report(`${at}/properties/${key}`, "call-arguments");
        else argument(wanted, node, `${at}/properties/${key}`, env, facts);
      }
      if (required(made).some((property) => !keys(given).includes(property))) report(`${at}/properties`, "call-arguments");
      return made;
    }
    if (name === "apply") {
      if (!only(args, ["function", "with"])) {
        report(at, "call-arguments");
        return UNKNOWN;
      }
      const fn = prune(body(args["function"], `${at}/function`, env, facts));
      if (fn.k !== "fn") {
        if (fn.k !== "unknown") report(`${at}/function`, "type-match");
        return UNKNOWN;
      }
      const given = args["with"] === EMPTY ? {} : args["with"];
      if (keys(given).join() !== keys(fn.takes).join()) report(`${at}/with`, "call-arguments");
      for (const [key, node] of entries(given)) argument(fn.takes[key] ?? UNKNOWN, node, `${at}/with/${key}`, env, facts);
      return fn.gives;
    }
    return undefined;
  };

  let scope: Record<string, Type> = {};

  const call = (urn: string, args: unknown, at: string, env: Map<string, Type>, facts: Facts): Type => {
    const { problems: found, part } = resolve(urn, "operation", at);
    problems.push(...found);
    if (!isRecord(part)) return UNKNOWN;
    const given = args === EMPTY ? {} : args;
    if (!isRecord(given)) {
      report(at, "body-form");
      return UNKNOWN;
    }
    if (urn.startsWith(`${CORE}:operation:`)) {
      const result = special(urn.slice(`${CORE}:operation:`.length), given, at, env, facts, scope);
      if (result !== undefined) return result;
    }
    const vars: Record<string, Type> = Object.fromEntries(entries(part["type-parameters"]).map(([name, kinds]) => [name, variable(kindsOf(kinds))]));
    for (const [name, bound] of Object.entries(vars)) seen.set(`${at}#type/${name}`, bound);
    const input = prune(typeOf(part["input"], vars));
    const outputs = Array.isArray(part["outputs"]) ? part["outputs"] : [];
    const [[, output] = ["", undefined]] = outputs.length === 1 ? entries(outputs[0]) : [];
    const value = isRecord(output) ? output["value"] : undefined;
    if (input.k !== "def" || input.kind !== "object") {
      report(at, "call-arguments");
      return UNKNOWN;
    }
    const properties = members(input, "properties");
    for (const [key, node] of Object.entries(given)) {
      const wanted = properties[key];
      if (wanted === undefined) {
        report(`${at}/${key}`, "call-arguments");
        continue;
      }
      const extra = (urn === `${CORE}:operation:if` && key === "then") || (urn === `${CORE}:operation:and` && key === "right") ? factsOf(given[urn === `${CORE}:operation:if` ? "condition" : "left"]) : NO_FACTS;
      argument(wanted, node, `${at}/${key}`, env, merge(facts, extra));
    }
    if (required(input).some((property) => !(property in given))) report(at, "call-arguments");
    if (value === undefined || value === "none") {
      report(at, "type-match");
      return UNKNOWN;
    }
    return typeOf(value, vars);
  };

  const body = (node: unknown, at: string, env: Map<string, Type>, facts: Facts): Type => {
    const type = checkNode(node, at, env, facts);
    seen.set(at, type);
    return type;
  };

  const checkNode = (node: unknown, at: string, env: Map<string, Type>, facts: Facts): Type => {
    if (!isRecord(node) || Object.keys(node).length !== 1) {
      report(at, "body-form");
      return UNKNOWN;
    }
    const [[head, value]] = Object.entries(node) as [[string, unknown]];
    if (head === "path") return read(value, at, env, facts).type;
    if (head === "decimal" || head === "string" || head === "boolean") {
      const ok = head === "decimal" ? value instanceof Decimal : typeof value === head;
      if (!ok) report(at, "body-form");
      return { k: "prim", name: head };
    }
    if (head === "value") {
      if (!only(value, ["definition", "is"])) {
        report(at, "body-form");
        return UNKNOWN;
      }
      const resolved = resolveType(Object.keys(scope), value["definition"], `${at}/value/definition`);
      problems.push(...resolved);
      const type = typeOf(value["definition"], scope);
      literal(type, value["is"], `${at}/value/is`);
      return type;
    }
    if (head === "let") {
      if (!only(value, ["name", "value", "in"])) {
        report(at, "body-form");
        return UNKNOWN;
      }
      const name = value["name"];
      const type = body(value["value"], `${at}/let/value`, env, facts);
      if (typeof name !== "string" || env.has(name)) {
        report(`${at}/let/name`, "bound-name");
        return body(value["in"], `${at}/let/in`, env, facts);
      }
      return body(value["in"], `${at}/let/in`, new Map([...env, [name, type]]), facts);
    }
    if (URN.test(head)) return call(head, value, `${at}/${head}`, env, facts);
    report(at, "body-form");
    return UNKNOWN;
  };

  for (const [name, operation] of entries(operations)) {
    if (!isRecord(operation)) continue;
    const path = `/operations/${name}`;
    reset();
    seen = new Map();
    scope = Object.fromEntries(entries(operation["type-parameters"]).map(([parameter, kinds]) => [parameter, { k: "param", name: parameter, kinds: kindsOf(kinds) } as Type]));
    const env = new Map([["input", typeOf(operation["input"], scope)]]);
    const outputs = Array.isArray(operation["outputs"]) ? operation["outputs"] : [];
    outputs.forEach((output, index) => {
      for (const [outputName, fields] of entries(output)) {
        const when = isRecord(fields) ? fields["when"] : undefined;
        if (when === "always" || when === "otherwise" || when === undefined) continue;
        const at = `${path}/outputs/${index}/${outputName}/when`;
        expect(BOOLEAN, body(when, at, env, NO_FACTS), at);
      }
    });
    const code = operation["body"];
    if (code !== EMPTY && code !== undefined) {
      const [[, result] = ["", undefined]] = outputs.length === 1 ? entries(outputs[0]) : [];
      const wanted = isRecord(result) && result["value"] !== EMPTY ? typeOf(result["value"], scope) : UNKNOWN;
      expect(wanted, body(code, `${path}/body`, env, NO_FACTS), `${path}/body`);
    }
    recordTypes?.(name, new Map([...seen].map(([at, type]) => [at, resolved(type)])));
  }
  return problems;
};
