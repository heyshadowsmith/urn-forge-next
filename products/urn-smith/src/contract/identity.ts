import { valueOf } from "../contracts/runtime.ts";
import { TAG } from "../model/model.ts";
import { CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, keys, requiredOf, scopeOf } from "./types.ts";

const MESSAGES = new Map([
  ["identifier-property", "Must name a required property of the object that is a string or a decimal"],
  ["identified-contract", "Must name a contract in uses that has a definition with an identifier"],
  ["tagged-variants", "Must be an object with no property kind"],
  ["string-keys", "Must be string, or a definition that narrows string"],
] as const);

export const checkIdentity = (file: Record<string, unknown>, find: FindPart, findContract: (urn: string) => unknown): ProblemWithoutSeverity[] => {
  const { typeOf, members } = createTypes(find);
  const listed = keys(valueOf(file, "uses"));

  const hasIdentifier = (contract: unknown): boolean => entries(valueOf(contract, "definitions")).some(([, definition]) => valueOf(definition, "identifier") !== undefined);

  return entries(valueOf(file, "definitions")).flatMap(([name, definition]) => {
    const problem = (path: string, rule: Parameters<typeof MESSAGES.get>[0]): ProblemWithoutSeverity => ({ path: `/definitions/${name}/${path}`, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message: MESSAGES.get(rule)! });
    const problems: ProblemWithoutSeverity[] = [];
    const scope = scopeOf(definition, "parameter");
    const identifier = valueOf(definition, "identifier");
    if (identifier !== undefined) {
      const { kind } = typeOf(valueOf(valueOf(definition, "properties"), String(identifier)), scope);
      if (!requiredOf(definition).includes(String(identifier)) || !["string", "decimal"].includes(kind)) {
        const names = requiredOf(definition).filter((property) => ["string", "decimal"].includes(typeOf(valueOf(valueOf(definition, "properties"), property), scope).kind));
        problems.push({ ...problem("identifier", "identifier-property"), ...(names.length === 0 ? { fix: "Name a string or a decimal property here, and in the rule required-properties" } : { allowed: names.join(", "), fix: `Write ${names[0]!} in place of ${String(identifier)}` }) });
      }
    }
    const identifies = valueOf(definition, "identifies");
    if (identifies !== undefined) {
      const target = findContract(String(identifies));
      if (target === undefined ? !listed.includes(String(identifies)) : !hasIdentifier(target)) problems.push(problem("identifies", "identified-contract"));
    }
    const mapKeys = valueOf(definition, "keys");
    if (!["string", "unknown"].includes(typeOf(mapKeys, scope).kind)) problems.push(problem("keys", "string-keys"));
    for (const [variantName, variant] of entries(valueOf(definition, "variants"))) {
      const type = typeOf(variant, scope);
      if (type.kind === "parameter") problems.push({ ...problem(`variants/${variantName}`, "tagged-variants"), message: `Must not be the type parameter ${type.name}, because its type can have a property kind, and the union writes the name of the variant there`, fix: `Name an object definition in place of ${type.name}` });
      else if (members(type, "properties").has(TAG)) problems.push({ ...problem(`variants/${variantName}`, "tagged-variants"), message: "Must be an object with no property kind, because the union writes the name of the variant there", fix: `Rename the property kind of ${type.name}` });
      else if (!["unknown", "object"].includes(type.kind)) problems.push({ ...problem(`variants/${variantName}`, "tagged-variants"), message: `Must be an object definition, and the type of this is ${type.kind}`, fix: `Declare an object definition with a property that holds the ${type.kind}, and write its URN here` });
    }
    return problems;
  });
};
