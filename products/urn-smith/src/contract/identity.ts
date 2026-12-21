import { valueOf } from "../contracts/runtime.ts";
import { isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, type InferredType } from "./types.ts";

const MESSAGES = new Map([
  ["identifier-property", "Must name a required property of the object that is a string or a decimal"],
  ["identified-contract", "Must name a contract in uses that has a definition with an identifier"],
  ["tagged-variants", "Must be an object that does not have the tag as a property"],
  ["distinct-variants", "Must have a JSON type that no other variant has, or the union needs a tag"],
] as const);

const DEPTH = 16;

export const checkIdentity = (own: string, file: Record<string, unknown>, find: FindPart, findContract: (urn: string) => Record<string, unknown> | undefined): ProblemWithoutSeverity[] => {
  const problems: ProblemWithoutSeverity[] = [];
  const report = (path: string, rule: Parameters<typeof MESSAGES.get>[0]): void => {
    problems.push({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message: MESSAGES.get(rule) ?? "" });
  };
  const { typeOf, prune, members, kindOf, requiredOf } = createTypes(find);
  const rigid = (parameters: unknown): Record<string, InferredType> => Object.fromEntries(entries(parameters).map(([name]) => [name, { k: "param", name, kinds: "any" } as InferredType]));
  const declared = valueOf(file, "uses");
  const uses = isRecord(declared) ? Object.keys(declared) : [];

  const hasIdentifier = (contract: Record<string, unknown>): boolean => entries(valueOf(contract, "definitions")).some(([, definition]) => typeof valueOf(definition, "identifier") === "string");

  const jsonTypes = (type: InferredType, depth: number): string[] => {
    const t = prune(type);
    if (depth > DEPTH || t.k === "unknown" || t.k === "param" || t.k === "var" || t.k === "fn") return [];
    if (t.k === "prim") return [t.name === "decimal" ? "number" : t.name];
    if (t.k === "list") return ["array"];
    if (t.k === "map") return ["object"];
    if (t.kind === "union") return [...members(t, "variants").values()].flatMap((variant) => jsonTypes(variant, depth + 1));
    return ["object"];
  };

  for (const [name, definition] of entries(valueOf(file, "definitions"))) {
    if (!isRecord(definition)) continue;
    const at = `/definitions/${name}`;
    const scope = rigid(valueOf(definition, "type-parameters"));
    const identifier = valueOf(definition, "identifier");
    if (typeof identifier === "string") {
      const property = valueOf(valueOf(definition, "properties"), identifier);
      const type = property === undefined ? undefined : prune(typeOf(property, scope));
      const kind = type === undefined || type.k === "unknown" ? "" : kindOf(type);
      if (!requiredOf(valueOf(definition, "rules")).includes(identifier) || !["string", "decimal"].includes(kind)) report(`${at}/identifier`, "identifier-property");
    }
    const identifies = valueOf(definition, "identifies");
    if (typeof identifies === "string") {
      const target = identifies === own ? file : uses.includes(identifies) ? findContract(identifies) : undefined;
      if ((identifies !== own && !uses.includes(identifies)) || (target !== undefined && !hasIdentifier(target))) report(`${at}/identifies`, "identified-contract");
    }
    if (valueOf(definition, "type") !== "union") continue;
    const tag = valueOf(definition, "tag");
    const seen = new Set<string>();
    for (const [variantName, variant] of entries(valueOf(definition, "variants"))) {
      const type = prune(typeOf(variant, scope));
      if (typeof tag === "string") {
        if (type.k === "unknown") continue;
        if (type.k !== "def" || type.kind !== "object" || members(type, "properties").has(tag)) report(`${at}/variants/${variantName}`, "tagged-variants");
        continue;
      }
      const found = jsonTypes(type, 0);
      if (found.some((json) => seen.has(json))) report(`${at}/variants/${variantName}`, "distinct-variants");
      for (const json of found) seen.add(json);
    }
  }
  return problems;
};
