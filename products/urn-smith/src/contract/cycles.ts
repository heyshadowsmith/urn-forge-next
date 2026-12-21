import { valueOf } from "../contracts/runtime.ts";
import { isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { entries, type FindPart, keys, URN } from "./types.ts";

const SECTIONS = new Map([
  ["definitions", "definition"],
  ["rules", "rule"],
  ["operations", "operation"],
]);
const REQUIRED = "urn:urn-smith:core:rule:required-properties";
const KINDS = ["boolean", "decimal", "string"];
const DEPTH = 64;

const sortOf = (urn: string): string | undefined => urn.split(":").at(3);

const urnsIn = (value: unknown, sort: string): string[] => {
  if (typeof value === "string") return URN.test(value) && sortOf(value) === sort ? [value] : [];
  if (Array.isArray(value)) return value.flatMap((item) => urnsIn(item, sort));
  return entries(value).flatMap(([key, item]) => [...(URN.test(key) && sortOf(key) === sort ? [key] : []), ...urnsIn(item, sort)]);
};

const ruleUses = (uses: unknown): string[] => (Array.isArray(uses) ? uses.flatMap((use) => keys(use).filter((key) => URN.test(key))) : []);

const narrowed = (type: unknown): string[] => {
  if (typeof type === "string") return URN.test(type) ? [type] : [];
  return keys(type).filter((key) => URN.test(key));
};

const edges = (urn: string, part: Record<string, unknown>): string[] => {
  const sort = sortOf(urn);
  if (sort === "definition") return narrowed(valueOf(part, "type"));
  const check = valueOf(part, "check");
  if (sort === "rule") return typeof check === "string" && check !== "none" ? [check] : [];
  const declared = valueOf(part, "outputs");
  const outputs = Array.isArray(declared) ? declared : [];
  return [
    ...urnsIn(valueOf(part, "body"), "operation"),
    ...outputs.flatMap((output) => entries(output).flatMap(([, fields]) => (isRecord(fields) ? [...urnsIn(valueOf(fields, "when"), "operation"), ...ruleUses(valueOf(fields, "rules"))] : []))),
    ...ruleUses(valueOf(part, "rules")),
  ];
};

export const checkCycles = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const reaches = (from: string, to: string, seen: Set<string>): boolean => {
    const part = find(from);
    if (part === undefined) return false;
    return edges(from, part).some((next) => {
      if (next === to) return true;
      if (seen.has(next)) return false;
      seen.add(next);
      return reaches(next, to, seen);
    });
  };

  const finite = (type: unknown, scope: Map<string, boolean>, visiting: Set<string>, depth: number): boolean => {
    if (depth > DEPTH) return true;
    if (typeof type === "string") {
      if (scope.has(type)) return scope.get(type) ?? true;
      if (KINDS.includes(type) || !URN.test(type)) return true;
      return definitionFinite(type, new Map(), visiting, depth);
    }
    const [[urn, args] = ["", undefined]] = entries(type);
    if (urn === "function" || !URN.test(urn)) return true;
    const given = new Map(entries(args).map(([name, arg]) => [name, finite(arg, scope, visiting, depth + 1)]));
    return definitionFinite(urn, given, visiting, depth);
  };

  const definitionFinite = (urn: string, args: Map<string, boolean>, visiting: Set<string>, depth: number): boolean => {
    const part = find(urn);
    if (part === undefined) return true;
    const key = `${urn} ${JSON.stringify(Object.fromEntries(args))}`;
    if (visiting.has(key)) return false;
    const inner = new Set([...visiting, key]);
    const scope = new Map(keys(valueOf(part, "type-parameters")).map((name) => [name, args.get(name) ?? true]));
    const kind = valueOf(part, "type");
    if (kind === "array" || kind === "map") return true;
    if (kind === "union") return entries(valueOf(part, "variants")).some(([, variant]) => finite(variant, scope, inner, depth + 1));
    if (kind === "object") {
      const rules = valueOf(part, "rules");
      const uses = Array.isArray(rules) ? rules : [];
      const required = uses.flatMap((use) => {
        const names = valueOf(valueOf(use, REQUIRED), "properties");
        return Array.isArray(names) ? names.map((item) => String(item)) : [];
      });
      return entries(valueOf(part, "properties")).every(([name, property]) => !required.includes(name) || finite(property, scope, inner, depth + 1));
    }
    return finite(kind, scope, inner, depth + 1);
  };

  const problems: ProblemWithoutSeverity[] = [];
  const cyclic = new Set<string>();
  for (const [section, sort] of SECTIONS) {
    for (const [name, part] of entries(valueOf(file, section))) {
      if (!isRecord(part)) continue;
      const urn = `${own}:${sort}:${name}`;
      if (!reaches(urn, urn, new Set())) continue;
      cyclic.add(urn);
      problems.push({ path: `/${section}/${name}`, rule: `${CONTRACT_CHECKING_URN}:rule:acyclic-parts`, message: `Must not reach the ${sort} itself through other parts` });
    }
  }
  for (const [name, part] of entries(valueOf(file, "definitions"))) {
    const urn = `${own}:definition:${name}`;
    if (!isRecord(part) || cyclic.has(urn)) continue;
    const args = new Map(keys(valueOf(part, "type-parameters")).map((parameter) => [parameter, true]));
    if (!definitionFinite(urn, args, new Set(), 0)) problems.push({ path: `/definitions/${name}`, rule: `${CONTRACT_CHECKING_URN}:rule:finite-definition`, message: "Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it" });
  }
  return problems;
};
