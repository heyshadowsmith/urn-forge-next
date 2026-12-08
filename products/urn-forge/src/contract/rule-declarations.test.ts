import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const contract = (rules: string): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility: {callers: refuse-unknown}",
    "uses: []",
    "definitions: {}",
    "rules:",
    ...rules.split("\n").map((line) => `  ${line}`),
    "operations: {}",
    "",
  ].join("\n");

const FIELDS = [
  "description: The total is the sum of the lines",
  "intent: Keeps each invoice honest",
  "applies-to: [object]",
  "check: total-check",
  "failure-message: Must total {lines}",
  "fix: Add up the lines again",
  "severity: error",
];

const rule = (name: string, change: Record<string, string | undefined> = {}): string => {
  const fields = FIELDS.flatMap((line) => {
    const key = line.slice(0, line.indexOf(":"));
    if (!(key in change)) return [line];
    const value = change[key];
    return value === undefined ? [] : [`${key}: ${value}`];
  });
  const extra = Object.entries(change)
    .filter(([key, value]) => value !== undefined && !FIELDS.some((line) => line.startsWith(`${key}:`)))
    .map(([key, value]) => `${key}: ${value ?? ""}`);
  return [`${name}:`, ...[...fields, ...extra].map((line) => `  ${line}`)].join("\n");
};

const problems = (rules: string): string[] => checkContractFile("billing.contract.yaml", contract(rules)).map((problem) => `${problem.path} ${problem.rule}`);

const LANGUAGE = "urn:urn-forge:contract-language";
const STANDARD = "urn:urn-forge:standard:rule";

test("a rule with every field has no problems", () => {
  assert.deepEqual(problems(rule("total-matches")), []);
  assert.deepEqual(problems(rule("late", { "applies-to": "[operation, output, decimal]", severity: "warning", deprecated: "true" })), []);
});

test("a rule needs each field but deprecated", () => {
  for (const field of ["description", "intent", "applies-to", "check", "failure-message", "fix", "severity"]) {
    assert.deepEqual(problems(rule("total-matches", { [field]: undefined })), [`/rules/total-matches/${field} ${STANDARD}:required`], field);
  }
});

test("a rule with an unknown field is refused", () => {
  assert.deepEqual(problems(rule("total-matches", { parameters: "{}" })), [`/rules/total-matches/parameters ${LANGUAGE}:definition:rule-declaration`]);
});

test("a rule name is a name that is not reserved", () => {
  assert.deepEqual(problems(rule("always")), [`/rules/always ${LANGUAGE}:rule:not-reserved`]);
  assert.deepEqual(problems(rule("Total")), [`/rules/Total ${STANDARD}:pattern`]);
});

test("applies-to lists kinds, operation or output, each once", () => {
  assert.deepEqual(problems(rule("a", { "applies-to": "[]" })), [`/rules/a/applies-to ${STANDARD}:min-items`]);
  assert.deepEqual(problems(rule("a", { "applies-to": "[string, string]" })), [`/rules/a/applies-to ${STANDARD}:unique-items`]);
  assert.deepEqual(problems(rule("a", { "applies-to": "[text]" })), [`/rules/a/applies-to/0 ${STANDARD}:enum`]);
  assert.deepEqual(problems(rule("a", { "applies-to": "object" })), [`/rules/a/applies-to ${LANGUAGE}:definition:places`]);
});

test("check names an operation by a name that is not reserved", () => {
  assert.deepEqual(problems(rule("a", { check: "none" })), [`/rules/a/check ${LANGUAGE}:rule:not-reserved`]);
  assert.deepEqual(problems(rule("a", { check: "{total-check: {}}" })), [`/rules/a/check ${LANGUAGE}:definition:part-name`]);
});

test("a failure message and a fix are one line of text", () => {
  assert.deepEqual(problems(rule("a", { "failure-message": "'  '" })), [`/rules/a/failure-message ${STANDARD}:pattern`]);
  assert.deepEqual(problems(rule("a", { fix: '"one\\ntwo"' })), [`/rules/a/fix ${STANDARD}:pattern`]);
});

test("severity is error or warning", () => {
  assert.deepEqual(problems(rule("a", { severity: "info" })), [`/rules/a/severity ${STANDARD}:enum`]);
});
