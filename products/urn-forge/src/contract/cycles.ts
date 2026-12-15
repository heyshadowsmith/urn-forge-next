import { isRecord, LANGUAGE, type Problem } from "./check.ts";
import { entries, type Find, keys, URN } from "./types.ts";

const SECTIONS: Record<string, string> = { definitions: "definition", rules: "rule", operations: "operation" };
const REQUIRED = "urn:urn-forge:core:rule:required";
const KINDS = ["boolean", "decimal", "string"];
const DEPTH = 64;

const sortOf = (urn: string): string => urn.split(":")[3] ?? "";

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
  if (sort === "definition") return narrowed(part["type"]);
  if (sort === "rule") return typeof part["check"] === "string" && part["check"] !== "none" ? [part["check"]] : [];
  const outputs = Array.isArray(part["outputs"]) ? part["outputs"] : [];
  return [
    ...urnsIn(part["body"], "operation"),
    ...outputs.flatMap((output) => entries(output).flatMap(([, fields]) => (isRecord(fields) ? [...urnsIn(fields["when"], "operation"), ...ruleUses(fields["rules"])] : []))),
    ...ruleUses(part["rules"]),
  ];
};

export const checkCycles = (own: string, file: Record<string, unknown>, find: Find): Problem[] => {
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

  const finite = (type: unknown, scope: Record<string, boolean>, visiting: Set<string>, depth: number): boolean => {
    if (depth > DEPTH) return true;
    if (typeof type === "string") {
      if (type in scope) return scope[type] ?? true;
      if (KINDS.includes(type) || !URN.test(type)) return true;
      return definitionFinite(type, {}, visiting, depth);
    }
    const [[urn, args] = ["", undefined]] = entries(type);
    if (urn === "function" || !URN.test(urn)) return true;
    const given = Object.fromEntries(entries(args).map(([name, arg]) => [name, finite(arg, scope, visiting, depth + 1)]));
    return definitionFinite(urn, given, visiting, depth);
  };

  const definitionFinite = (urn: string, args: Record<string, boolean>, visiting: Set<string>, depth: number): boolean => {
    const part = find(urn);
    if (part === undefined) return true;
    const key = `${urn} ${JSON.stringify(args)}`;
    if (visiting.has(key)) return false;
    const inner = new Set([...visiting, key]);
    const scope = Object.fromEntries(keys(part["type-parameters"]).map((name) => [name, args[name] ?? true]));
    const kind = part["type"];
    if (kind === "array" || kind === "map") return true;
    if (kind === "union") return entries(part["variants"]).some(([, variant]) => finite(variant, scope, inner, depth + 1));
    if (kind === "object") {
      const uses = Array.isArray(part["rules"]) ? part["rules"] : [];
      const required = uses.flatMap((use) => {
        const names = isRecord(use) && isRecord(use[REQUIRED]) ? use[REQUIRED]["properties"] : undefined;
        return Array.isArray(names) ? names.map(String) : [];
      });
      return entries(part["properties"]).every(([name, property]) => !required.includes(name) || finite(property, scope, inner, depth + 1));
    }
    return finite(kind, scope, inner, depth + 1);
  };

  const problems: Problem[] = [];
  const cyclic = new Set<string>();
  for (const [section, sort] of Object.entries(SECTIONS)) {
    for (const [name, part] of entries(file[section])) {
      if (!isRecord(part)) continue;
      const urn = `${own}:${sort}:${name}`;
      if (!reaches(urn, urn, new Set())) continue;
      cyclic.add(urn);
      problems.push({ path: `/${section}/${name}`, rule: `${LANGUAGE}:rule:acyclic-parts`, message: `Must not reach the ${sort} itself through other parts` });
    }
  }
  for (const [name, part] of entries(file["definitions"])) {
    const urn = `${own}:definition:${name}`;
    if (!isRecord(part) || cyclic.has(urn)) continue;
    const args = Object.fromEntries(keys(part["type-parameters"]).map((parameter) => [parameter, true]));
    if (!definitionFinite(urn, args, new Set(), 0)) problems.push({ path: `/definitions/${name}`, rule: `${LANGUAGE}:rule:finite-definition`, message: "Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it" });
  }
  return problems;
};
