import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const ISSUE = "urn:urn-forge:core:issue";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));
const checkContractFile = (name: string, text: string) => checkContractFiles([{ name, text }, ...fixtures])[name] ?? [];

const contract = (rules: string): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility:",
    "    callers: refuse-unknown",
    "uses:",
    "  urn:urn-forge:core: 0.1.0",
    "definitions:",
    "  amount:",
    "    description: An amount",
    "    intent: Bills an amount",
    "    type: decimal",
    "    type-parameters: none",
    "    rules:",
    ...rules.split("\n").map((line) => `      ${line}`),
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const STANDARD_RULE = "urn:urn-forge:core:rule";

const use = (rule: string, args: string): string => {
  const name = rule.startsWith("urn:") || rule === "none" ? rule : `${STANDARD_RULE}:${rule}`;
  return (args.includes(":") ? [`- ${name}:`, ...args.split("\n").map((line) => `    ${line}`)] : [`- ${name}: ${args}`]).join("\n");
};

const CHECKED_ELSEWHERE = ["urn:urn-forge:contract-checking:rule:applies-to", "urn:urn-forge:contract-checking:rule:rule-arguments"];

const problems = (...uses: string[]): string[] =>
  checkContractFile("billing.contract.yaml", contract(uses.join("\n")))
    .filter((problem) => !CHECKED_ELSEWHERE.includes(problem.rule))
    .map((problem) => `${problem.path} ${problem.rule}`);

const AT = "/definitions/amount/rules";
const LANGUAGE = "urn:urn-forge:contract-checking";

test("a rule use names one rule with its arguments", () => {
  assert.deepEqual(
    problems(use("minimum", "bound: 0"), use("scale", "digits: 2"), use("enum", "choices:\n  - 1\n  - 2.5"), use("unique-items", "none"), use("required", "flag: true\npart:\n  name: x")),
    [],
  );
});

test("a rule use with no rule or two rules is refused", () => {
  assert.deepEqual(problems("- none"), [`/definitions/amount/rules/0 ${ISSUE}:type`]);
  assert.deepEqual(problems(use("minimum", "bound: 0"), `  ${STANDARD_RULE}:maximum:\n    bound: 9`), [`${AT}/0 ${LANGUAGE}:rule:one-entry`]);
});

test("a rule use is a map from a rule URN to a map of arguments", () => {
  assert.deepEqual(problems(`- ${STANDARD_RULE}:minimum`), [`/definitions/amount/rules/0 ${ISSUE}:type`]);
  assert.deepEqual(problems(use("minimum", "0")), [`/definitions/amount/rules/0/${STANDARD_RULE}:minimum ${ISSUE}:type`]);
  assert.deepEqual(problems(use("none", "none")), [`${AT}/0/none urn:urn-forge:core:rule:pattern`]);
  assert.deepEqual(problems(use("minimum", "Bound: 0")), [`${AT}/0/${STANDARD_RULE}:minimum/Bound urn:urn-forge:core:rule:pattern`]);
  assert.deepEqual(problems(use("minimum", "bound: null")), [`/definitions/amount/rules/0/${STANDARD_RULE}:minimum/bound ${ISSUE}:type`]);
  assert.deepEqual(problems(use("enum", "choices:\n  - 1\n  - null")), [`/definitions/amount/rules/0/${STANDARD_RULE}:enum/choices/1 ${ISSUE}:type`]);
});

test("each measure has at most one lower and one upper bound", () => {
  assert.deepEqual(problems(use("minimum", "bound: 0"), use("exclusive-minimum", "bound: 1")), [`${AT} ${LANGUAGE}:rule:one-bound-per-side`]);
  assert.deepEqual(problems(use("max-length", "count: 5"), use("max-length", "count: 9")), [`${AT} ${LANGUAGE}:rule:one-bound-per-side`]);
  assert.deepEqual(problems(use("minimum", "bound: 0"), use("min-length", "count: 1"), use("maximum", "bound: 9"), use("max-items", "count: 3")), []);
});

test("each lower bound is at most the upper bound of the same measure", () => {
  assert.deepEqual(problems(use("minimum", "bound: 10"), use("maximum", "bound: 9.99999999999999999999")), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems(use("minimum", "bound: 5"), use("maximum", "bound: 5")), []);
  assert.deepEqual(problems(use("exclusive-minimum", "bound: 4.9"), use("exclusive-maximum", "bound: 5")), []);
  assert.deepEqual(problems(use("min-entries", "count: 4"), use("max-entries", "count: 3")), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems(use("min-length", "count: 4"), use("max-items", "count: 3")), []);
});

test("a bound that is missing or not a number breaks the order", () => {
  assert.deepEqual(problems(use("minimum", "bound: '1'"), use("maximum", "bound: 9")), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems(use("minimum", "none"), use("maximum", "bound: 9")), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems(use("minimum", "none")), []);
});

test("an exclusive bound must be below the bound on the other side", () => {
  for (const pair of [
    [use("exclusive-minimum", "bound: 5"), use("exclusive-maximum", "bound: 5")],
    [use("minimum", "bound: 5"), use("exclusive-maximum", "bound: 5")],
    [use("exclusive-minimum", "bound: 5"), use("maximum", "bound: 5")],
  ]) {
    assert.deepEqual(problems(...pair), [`${AT} ${LANGUAGE}:rule:bounds-in-order`], pair.join("\n"));
  }
});
