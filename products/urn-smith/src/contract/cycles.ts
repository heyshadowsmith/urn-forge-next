import { valueOf } from "../contracts/runtime.ts";
import { CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { entries, type FindPart, keys, requiredOf } from "./types.ts";

const SORTS = ["definition", "rule", "operation"];

const usesIn = (uses: unknown): string[] => (Array.isArray(uses) ? uses.flatMap(keys) : []);

const outputEdges = (outputs: unknown): string[] =>
  (Array.isArray(outputs) ? outputs : []).flatMap((output) => entries(output).flatMap(([, fields]) => [String(valueOf(fields, "when")), ...usesIn(valueOf(fields, "rules"))]));

const edges = (part: unknown): string[] => {
  const type = valueOf(part, "type");
  return [String(type), ...keys(type), String(valueOf(part, "check")), ...usesIn(valueOf(part, "rules")), ...outputEdges(valueOf(part, "outputs"))];
};

export const checkCycles = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const reachedFrom = (urn: string, reached: Set<string>): Set<string> => {
    for (const next of edges(find(urn))) {
      if (reached.has(next)) continue;
      reached.add(next);
      reachedFrom(next, reached);
    }
    return reached;
  };

  const finite = (type: unknown, scope: Map<string, boolean>, visiting: string[]): boolean => {
    if (typeof type === "string") return scope.get(type) ?? definitionFinite(type, new Map(), visiting);
    return entries(type).every(([urn, args]) => definitionFinite(urn, new Map(entries(args).map(([name, arg]) => [name, finite(arg, scope, visiting)])), visiting));
  };

  const definitionFinite = (urn: string, args: Map<string, boolean>, visiting: string[]): boolean => {
    const key = JSON.stringify([urn, ...args]);
    if (visiting.includes(key)) return false;
    const inner = [...visiting, key];
    const part = find(urn);
    const kind = valueOf(part, "type");
    if (kind === "union") return entries(valueOf(part, "variants")).some(([, variant]) => finite(variant, args, inner));
    if (kind === "object") return requiredOf(part).every((name) => finite(valueOf(valueOf(part, "properties"), name), args, inner));
    return finite(kind, args, inner);
  };

  const chainOf = (urn: string): string[] => {
    const before = new Map<string, string>();
    const reached = [urn];
    for (const from of reached) {
      for (const next of edges(find(from))) {
        if (before.has(next)) continue;
        before.set(next, from);
        reached.push(next);
      }
    }
    const chain = [before.get(urn)!, urn];
    while (chain[0] !== urn) chain.unshift(before.get(chain[0]!)!);
    return chain;
  };
  const endless = (name: string, urn: string): Partial<ProblemWithoutSeverity> => {
    const part = find(urn);
    const property = requiredOf(part).find((each) => !finite(valueOf(valueOf(part, "properties"), each), new Map(), [urn]));
    return property === undefined ? {} : { found: `${name} must have ${property}, which leads back to ${name}`, fix: `Remove ${property} from the properties of the rule required-properties, or give ${property} the type of a list` };
  };

  const urnsOf = (sort: string): { name: string; urn: string }[] => keys(valueOf(file, `${sort}s`)).map((name) => ({ name, urn: `${own}:${sort}:${name}` }));
  const isCyclic = (urn: string): boolean => reachedFrom(urn, new Set()).has(urn);
  return [
    ...SORTS.flatMap((sort) =>
      urnsOf(sort)
        .filter(({ urn }) => isCyclic(urn))
        .map(({ name }) => ({ path: `/${sort}s/${name}`, rule: `${CONTRACT_CHECKING_URN}:rule:acyclic-parts`, message: `Must not reach the ${sort} itself through other parts`, found: chainOf(`${own}:${sort}:${name}`).join(" -> "), fix: "Change one part of the chain so that it does not name the next part" })),
    ),
    ...urnsOf("definition")
      .filter(({ urn }) => !isCyclic(urn) && !definitionFinite(urn, new Map(), []))
      .map(({ name, urn }) => ({ path: `/definitions/${name}`, rule: `${CONTRACT_CHECKING_URN}:rule:finite-definition`, message: "Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it", ...endless(name, urn) })),
  ];
};
