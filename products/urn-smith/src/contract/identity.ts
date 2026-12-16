import { isRecord, LANGUAGE, type Problem } from "./check.ts";
import { createTypes, entries, type Find, type Type } from "./types.ts";

const MESSAGES = {
  "identifier-property": "Must name a required property of the object that is a string or a decimal",
  "identified-contract": "Must name a contract in uses that has a definition with an identifier",
  "tagged-variants": "Must be an object that does not have the tag as a property",
  "distinct-variants": "Must have a JSON type that no other variant has, or the union needs a tag",
};

const DEPTH = 16;

export const checkIdentity = (own: string, file: Record<string, unknown>, find: Find, contractOf: (urn: string) => Record<string, unknown> | undefined): Problem[] => {
  const problems: Problem[] = [];
  const report = (path: string, rule: keyof typeof MESSAGES): void => {
    problems.push({ path, rule: `${LANGUAGE}:rule:${rule}`, message: MESSAGES[rule] });
  };
  const { typeOf, prune, members, kindOf, requiredOf } = createTypes(find);
  const rigid = (parameters: unknown): Record<string, Type> => Object.fromEntries(entries(parameters).map(([name]) => [name, { k: "param", name, kinds: "any" } as Type]));
  const uses = isRecord(file["uses"]) ? Object.keys(file["uses"]) : [];

  const hasIdentifier = (contract: Record<string, unknown>): boolean => entries(contract["definitions"]).some(([, definition]) => isRecord(definition) && typeof definition["identifier"] === "string");

  const jsonTypes = (type: Type, depth: number): string[] => {
    const t = prune(type);
    if (depth > DEPTH || t.k === "unknown" || t.k === "param" || t.k === "var" || t.k === "fn") return [];
    if (t.k === "prim") return [t.name === "decimal" ? "number" : t.name];
    if (t.k === "list") return ["array"];
    if (t.k === "map") return ["object"];
    if (t.kind === "union") return Object.values(members(t, "variants")).flatMap((variant) => jsonTypes(variant, depth + 1));
    return ["object"];
  };

  for (const [name, definition] of entries(file["definitions"])) {
    if (!isRecord(definition)) continue;
    const at = `/definitions/${name}`;
    const scope = rigid(definition["type-parameters"]);
    const identifier = definition["identifier"];
    if (typeof identifier === "string") {
      const property = isRecord(definition["properties"]) ? definition["properties"][identifier] : undefined;
      const type = property === undefined ? undefined : prune(typeOf(property, scope));
      const kind = type === undefined || type.k === "unknown" ? "" : kindOf(type);
      if (!requiredOf(definition["rules"]).includes(identifier) || !["string", "decimal"].includes(kind)) report(`${at}/identifier`, "identifier-property");
    }
    const identifies = definition["identifies"];
    if (typeof identifies === "string") {
      const target = identifies === own ? file : uses.includes(identifies) ? contractOf(identifies) : undefined;
      if ((identifies !== own && !uses.includes(identifies)) || (target !== undefined && !hasIdentifier(target))) report(`${at}/identifies`, "identified-contract");
    }
    if (definition["type"] !== "union") continue;
    const tag = definition["tag"];
    const seen = new Set<string>();
    for (const [variantName, variant] of entries(definition["variants"])) {
      const type = prune(typeOf(variant, scope));
      if (typeof tag === "string") {
        if (type.k === "unknown") continue;
        if (type.k !== "def" || type.kind !== "object" || tag in members(type, "properties")) report(`${at}/variants/${variantName}`, "tagged-variants");
        continue;
      }
      const found = jsonTypes(type, 0);
      if (found.some((json) => seen.has(json))) report(`${at}/variants/${variantName}`, "distinct-variants");
      for (const json of found) seen.add(json);
    }
  }
  return problems;
};
