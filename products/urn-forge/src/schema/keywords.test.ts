import assert from "node:assert/strict";
import { test } from "node:test";
import schema from "../../contracts/capability-domain-contract.meta.v1.json" with { type: "json" };
import { readContract } from "../load/read.ts";
import { checkSchema } from "./check.ts";

const fixtures = new URL("../../fixtures/schema/", import.meta.url);
const fixture = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, fixtures));

const CANNOT_REJECT = new Set(["$schema", "$id", "title", "description", "$defs", "properties", "items", "$ref"]);

const REJECTED_BY: Record<string, { fixture: string; keyword: string; path: string }> = {
  type: { fixture: "type", keyword: "type", path: "/version" },
  required: { fixture: "required", keyword: "required", path: "/reactions" },
  additionalProperties: { fixture: "additional-properties", keyword: "additionalProperties", path: "/colour" },
  pattern: { fixture: "pattern", keyword: "pattern", path: "/version" },
  propertyNames: { fixture: "property-names", keyword: "propertyNames", path: "/shape" },
  minLength: { fixture: "min-length", keyword: "minLength", path: "/meta/summary" },
  enum: { fixture: "enum", keyword: "enum", path: "/shape/name/type" },
  minItems: { fixture: "min-items", keyword: "minItems", path: "/shape/name/enum" },
  anyOf: { fixture: "any-of", keyword: "anyOf", path: "/shape/name/enum/0" },
  dependentSchemas: { fixture: "dependent-schemas", keyword: "const", path: "/shape/count/type" },
  const: { fixture: "const", keyword: "const", path: "/derivations/0/pure" },
  oneOf: { fixture: "one-of", keyword: "oneOf", path: "/derivations/0/inputs/0" },
  if: { fixture: "if-then", keyword: "if", path: "" },
  then: { fixture: "if-then", keyword: "required", path: "/lifecycle" },
};

const APPLICATORS = new Set(["properties", "$defs", "dependentSchemas", "patternProperties"]);
const LISTS = new Set(["allOf", "anyOf", "oneOf", "prefixItems"]);
const SUBSCHEMAS = new Set(["items", "additionalProperties", "propertyNames", "not", "if", "then", "else", "contains"]);

const keywordsOf = (node: unknown, found = new Set<string>()): Set<string> => {
  if (typeof node !== "object" || node === null) return found;
  for (const [keyword, value] of Object.entries(node)) {
    found.add(keyword);
    if (APPLICATORS.has(keyword)) for (const sub of Object.values(value as object)) keywordsOf(sub, found);
    if (LISTS.has(keyword)) for (const sub of value as unknown[]) keywordsOf(sub, found);
    if (SUBSCHEMAS.has(keyword)) keywordsOf(value, found);
  }
  return found;
};

test("the valid base of the fixtures matches the meta-schema", () => {
  assert.deepEqual(checkSchema(fixture("valid")), []);
});

test("each keyword of the meta-schema has a failing fixture or cannot reject a contract", () => {
  const missing = [...keywordsOf(schema)].filter((keyword) => !CANNOT_REJECT.has(keyword) && !(keyword in REJECTED_BY));
  assert.deepEqual(missing, []);
});

test("each failing fixture is rejected by its keyword at its path", () => {
  for (const [keyword, expected] of Object.entries(REJECTED_BY)) {
    const findings = checkSchema(fixture(expected.fixture));
    assert.ok(findings.some((finding) => finding.keyword === expected.keyword && finding.path === expected.path), `${keyword}: ${JSON.stringify(findings)}`);
  }
});
