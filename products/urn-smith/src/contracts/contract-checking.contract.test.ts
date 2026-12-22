import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFile } from "../contract/check-set.ts";

const FILE = "contract-checking.contract.yaml";
const TEXT = readFileSync(new URL(FILE, import.meta.url), "utf8");

const VALUE_RULES = ["body-gives-result", "bounds-in-order", "free-key", "guards-in-order", "not-reserved", "one-bound-per-side", "one-entry", "structure-of-a-map", "structure-of-a-union", "structure-of-an-array", "structure-of-an-object"];
const READ_RULES = ["readable-path"];
const SET_RULES = [
  "acyclic-parts",
  "acyclic-uses",
  "block-style",
  "body-form",
  "bound-name",
  "call-arguments",
  "condition-fits-operation",
  "contract-file-name",
  "deprecated-part",
  "distinct-variants",
  "domain-matches-file",
  "finite-definition",
  "free-domain-name",
  "free-generated-name",
  "guarded-read",
  "identified-contract",
  "identifier-property",
  "known-part",
  "known-property",
  "listed-contract",
  "listed-place",
  "loaded-contract",
  "message-parameters",
  "named-contract",
  "one-file-per-contract",
  "parse-rule-in-core",
  "pinned-version",
  "plain-decimal",
  "right-section",
  "rule-arguments",
  "tagged-variants",
  "type-arguments-match",
  "type-match",
  "unique-domain",
];

test("the contract-checking contract passes the check with no problem and no warning", () => {
  assert.deepEqual(checkContractFile(FILE, TEXT), []);
});

test("the contract-checking contract is urn:urn-smith:contract-checking at 0.1.0", () => {
  const contract = (parse(TEXT) as { contract: Record<string, string> }).contract;
  assert.deepEqual([contract["namespace"], contract["domain"], contract["version"]], ["urn-smith", "contract-checking", "0.1.0"]);
});

test("the contract declares each rule that the checks print, and no other rule", () => {
  const rules = (parse(TEXT) as { rules: Record<string, unknown> }).rules;
  assert.deepEqual(Object.keys(rules).sort(), [...VALUE_RULES, ...READ_RULES, ...SET_RULES].sort());
});

test("each value rule has a compiled check, and each set rule a check of the whole set that the implementation runs", () => {
  const { rules, operations } = parse(TEXT) as { rules: Record<string, { check: string }>; operations: Record<string, { body: unknown }> };
  const bodyOf = (rule: string): unknown => operations[(rules[rule]?.check ?? "").split(":").at(-1) ?? ""]?.body;
  for (const rule of [...VALUE_RULES, ...READ_RULES]) assert.notEqual(bodyOf(rule), "none", rule);
  for (const rule of SET_RULES) assert.equal(bodyOf(rule), "none", rule);
});

test("readable-path tells to give a path that can be read", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["readable-path"]?.["failure-message"], rules["readable-path"]?.["fix"], rules["readable-path"]?.["severity"]], [
    "Must be a file or folder that can be read",
    "Give the path of a contract file or of a folder",
    "error",
  ]);
});
