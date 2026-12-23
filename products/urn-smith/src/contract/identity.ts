import { valueOf } from "../contracts/runtime.ts";
import { CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, type InferredType, keys, requiredOf, scopeOf } from "./types.ts";

const MESSAGES = new Map([
  ["identifier-property", "Must name a required property of the object that is a string or a decimal"],
  ["identified-contract", "Must name a contract in uses that has a definition with an identifier"],
  ["tagged-variants", "Must be an object that does not have the tag as a property"],
  ["string-keys", "Must be string, or a definition that narrows string"],
  ["distinct-variants", "Must have a JSON type that no other variant has, or the union needs a tag"],
] as const);

export const checkIdentity = (file: Record<string, unknown>, find: FindPart, findContract: (urn: string) => unknown): ProblemWithoutSeverity[] => {
  const { typeOf, members } = createTypes(find);
  const listed = keys(valueOf(file, "uses"));

  const hasIdentifier = (contract: unknown): boolean => entries(valueOf(contract, "definitions")).some(([, definition]) => valueOf(definition, "identifier") !== undefined);

  const jsonTypes = (type: InferredType, visiting: string[]): string[] => {
    if (visiting.includes(type.name) || ["unknown", "parameter"].includes(type.kind)) return [];
    if (type.kind === "union") return [...members(type, "variants").values()].flatMap((variant) => jsonTypes(variant, [...visiting, type.name]));
    return [type.kind === "map" ? "object" : type.kind];
  };

  return entries(valueOf(file, "definitions")).flatMap(([name, definition]) => {
    const problem = (path: string, rule: Parameters<typeof MESSAGES.get>[0]): ProblemWithoutSeverity => ({ path: `/definitions/${name}/${path}`, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message: MESSAGES.get(rule)! });
    const problems: ProblemWithoutSeverity[] = [];
    const scope = scopeOf(definition, "parameter");
    const identifier = valueOf(definition, "identifier");
    if (identifier !== undefined) {
      const { kind } = typeOf(valueOf(valueOf(definition, "properties"), String(identifier)), scope);
      if (!requiredOf(definition).includes(String(identifier)) || !["string", "decimal"].includes(kind)) problems.push(problem("identifier", "identifier-property"));
    }
    const identifies = valueOf(definition, "identifies");
    if (identifies !== undefined) {
      const target = findContract(String(identifies));
      if (target === undefined ? !listed.includes(String(identifies)) : !hasIdentifier(target)) problems.push(problem("identifies", "identified-contract"));
    }
    const mapKeys = valueOf(definition, "keys");
    if (!["string", "unknown"].includes(typeOf(mapKeys, scope).kind)) problems.push(problem("keys", "string-keys"));
    const tag = valueOf(definition, "tag");
    const seen = new Set<string>();
    for (const [variantName, variant] of entries(valueOf(definition, "variants"))) {
      const type = typeOf(variant, scope);
      const found = tag === undefined ? jsonTypes(type, []) : [];
      if (found.some((json) => seen.has(json))) problems.push(problem(`variants/${variantName}`, "distinct-variants"));
      for (const json of found) seen.add(json);
      if (tag !== undefined && type.kind !== "unknown" && (type.kind !== "object" || members(type, "properties").has(String(tag)))) problems.push(problem(`variants/${variantName}`, "tagged-variants"));
    }
    return problems;
  });
};
