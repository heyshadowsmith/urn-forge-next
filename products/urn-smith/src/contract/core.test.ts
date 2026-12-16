import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFile, checkContractFiles, type ContractFile } from "./header.ts";

const CORE = readFileSync(new URL("core.contract.yaml", import.meta.url), "utf8");
const RULE = "urn:urn-smith:contract-checking:rule";
const STANDARD_RULES = ["enum", "minimum", "exclusive-minimum", "maximum", "exclusive-maximum", "scale", "multiple-of", "min-length", "max-length", "pattern", "format", "min-items", "max-items", "unique-items", "min-entries", "max-entries", "required"];

const billing = (version: string, type: string): ContractFile => ({
  name: "billing.contract.yaml",
  text: [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: A domain of the test",
    "  intent: Gives the test a contract that uses the core",
    "  compatibility:",
    "    callers: refuse-unknown",
    "uses:",
    `  urn:urn-smith:core: ${version}`,
    "definitions:",
    "  amounts:",
    "    description: Some amounts",
    "    intent: Names the amounts of an invoice",
    "    type:",
    `      ${type}:`,
    "        t: decimal",
    "    type-parameters: none",
    "    rules:",
    "      - urn:urn-smith:core:rule:min-items:",
    "          count: 1",
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const problems = (files: ContractFile[], name = "billing.contract.yaml"): string[] => (checkContractFiles(files)[name] ?? []).map((problem) => `${problem.path} ${problem.rule}`);

test("each set holds the shipped core contract, so a contract names its parts with no other file", () => {
  assert.deepEqual(problems([billing("0.1.0", "urn:urn-smith:core:definition:list-of")]), []);
});

test("a contract pins the version of the shipped core contract", () => {
  assert.deepEqual(problems([billing("1.0.0", "urn:urn-smith:core:definition:list-of")]), [`/uses/urn:urn-smith:core ${RULE}:pinned-version`]);
});

test("a URN of the core contract names a part that the core contract holds", () => {
  assert.deepEqual(problems([billing("0.1.0", "urn:urn-smith:core:definition:list")]), [`/definitions/amounts/type/urn:urn-smith:core:definition:list ${RULE}:known-part`]);
});

test("the shipped core contract passes every check, and a set may not give another file of it", () => {
  assert.deepEqual(problems([{ name: "core.contract.yaml", text: CORE }], "core.contract.yaml"), [`/contract ${RULE}:one-file-per-contract`]);
});

const PARSE_RULES = ["type", "unknown-key"];

test("the core contract holds each standard rule, checked by its own operation, and each rule that the parse enforces", () => {
  const core = parse(CORE) as { contract: Record<string, unknown>; rules: Record<string, { check: string; "applies-to": unknown }> };
  assert.equal(core.contract["version"], "0.1.0");
  assert.deepEqual(Object.keys(core.rules).sort(), [...STANDARD_RULES, ...PARSE_RULES].sort());
  for (const name of STANDARD_RULES) assert.equal(core.rules[name]?.check, `urn:urn-smith:core:operation:${name}-check`, name);
  for (const name of PARSE_RULES) assert.deepEqual([core.rules[name]?.check, core.rules[name]?.["applies-to"]], ["none", "none"], name);
});

test("a contract that uses a rule that the parse enforces breaks applies-to", () => {
  const file = billing("0.1.0", "urn:urn-smith:core:definition:list-of");
  const used = { ...file, text: file.text.replace("      - urn:urn-smith:core:rule:min-items:\n          count: 1", "      - urn:urn-smith:core:rule:type: none") };
  assert.notEqual(used.text, file.text);
  assert.deepEqual(problems([used]), [`/definitions/amounts/rules/0/urn:urn-smith:core:rule:type ${RULE}:applies-to`]);
});

test("a missing field breaks the required rule of the core contract", () => {
  assert.deepEqual(checkContractFile("billing.contract.yaml", billing("0.1.0", "urn:urn-smith:core:definition:list-of").text.replace("rules: none\n", "")).map((problem) => `${problem.path} ${problem.rule}`), ["/rules urn:urn-smith:core:rule:required"]);
});
