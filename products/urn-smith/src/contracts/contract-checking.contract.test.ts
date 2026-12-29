import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFile } from "../contract/check-set.ts";

const FILE = "contract-checking.contract.yaml";
const TEXT = readFileSync(new URL(FILE, import.meta.url), "utf8");

const VALUE_RULES = ["bounds-in-order", "free-key", "guards-in-order", "not-reserved", "one-bound-per-side", "one-entry", "structure-of-a-map", "structure-of-a-union", "structure-of-an-array", "structure-of-an-object"];
const READ_RULES = ["readable-path", "contract-in-folder"];
const SET_RULES = [
  "acyclic-parts",
  "acyclic-uses",
  "block-style",
  "condition-fits-operation",
  "contract-file-name",
  "deprecated-part",
  "stated-required-properties",
  "i-regexp-pattern",
  "string-keys",
  "domain-matches-file",
  "finite-definition",
  "no-cycle-through-generic",
  "free-domain-name",
  "free-generated-name",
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
  "rule-check-gives-boolean",
  "satisfiable-definition",
  "tagged-variants",
  "type-arguments-match",
  "type-with-structure",
  "unique-domain",
  "valid-yaml",
  "state-property-with-choices",
  "known-state",
  "reachable-state",
  "no-transition-from-final",
  "path-to-final-state",
  "subject-in-and-out",
  "one-entry-per-from-state",
  "operation-in-transitions",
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

test("the operations of the contract are the checks of its rules, and problems-of-set", () => {
  const { rules, operations } = parse(TEXT) as { rules: Record<string, { check: string }>; operations: Record<string, unknown> };
  assert.deepEqual(Object.keys(operations).sort(), ["problems-of-set", ...Object.values(rules).map(({ check }) => check.split(":").at(-1))].sort());
});

test("readable-path tells to give a path that can be read", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["readable-path"]?.["failure-message"], rules["readable-path"]?.["fix"], rules["readable-path"]?.["severity"]], [
    "Must be a file or folder that can be read",
    "Give the path of a contract file or of a folder",
    "error",
  ]);
});
