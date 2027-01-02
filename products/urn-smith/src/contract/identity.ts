import { valueOf } from "../contracts/runtime.ts";
import { TAG } from "../model/model.ts";
import { problem, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, keys, requiredOf, scopeOf } from "./types.ts";

export const checkIdentity = (file: Record<string, unknown>, find: FindPart, findContract: (urn: string) => unknown): ProblemWithoutSeverity[] => {
  const { typeOf, members } = createTypes(find);
  const listed = keys(valueOf(file, "uses"));

  const hasIdentifier = (contract: unknown): boolean => entries(valueOf(contract, "definitions")).some(([, definition]) => valueOf(definition, "identifier") !== undefined);

  return entries(valueOf(file, "definitions")).flatMap(([name, definition]) => {
    const at = `/definitions/${name}`;
    const problems: ProblemWithoutSeverity[] = [];
    const scope = scopeOf(definition, "parameter");
    const identifier = valueOf(definition, "identifier");
    if (identifier !== undefined) {
      const { kind } = typeOf(valueOf(valueOf(definition, "properties"), String(identifier)), scope);
      if (!requiredOf(definition).includes(String(identifier)) || !["string", "decimal"].includes(kind)) {
        const names = requiredOf(definition).filter((property) => ["string", "decimal"].includes(typeOf(valueOf(valueOf(definition, "properties"), property), scope).kind));
        problems.push(problem(`${at}/identifier`, "identifier-property", "Must name a required property of the object that is a string or a decimal", names.length === 0 ? {} : { allowed: names.join(", ") }));
      }
    }
    const identifies = valueOf(definition, "identifies");
    if (identifies !== undefined) {
      const target = findContract(String(identifies));
      if (target === undefined ? !listed.includes(String(identifies)) : !hasIdentifier(target)) problems.push(problem(`${at}/identifies`, "identified-contract", "Must name a contract in uses that has a definition with an identifier"));
    }
    const mapKeys = valueOf(definition, "keys");
    if (!["string", "unknown"].includes(typeOf(mapKeys, scope).kind)) problems.push(problem(`${at}/keys`, "string-keys", "Must be string, or a definition that narrows string"));
    for (const [variantName, variant] of entries(valueOf(definition, "variants"))) {
      const type = typeOf(variant, scope);
      const message =
        type.kind === "parameter" ? `Must not be the type parameter ${type.name}, because its type can have a property kind, and the union writes the name of the variant there`
        : members(type, "properties").has(TAG) ? "Must be an object with no property kind, because the union writes the name of the variant there"
        : ["unknown", "object"].includes(type.kind) ? undefined
        : `Must be an object definition, and the type of this is ${type.kind}`;
      if (message !== undefined) problems.push(problem(`${at}/variants/${variantName}`, "tagged-variants", message));
    }
    return problems;
  });
};
