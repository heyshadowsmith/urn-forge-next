import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./check-set.ts";

const FIXTURES = new URL("../../fixtures/test-contract-set/", import.meta.url);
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
    "uses:",
    "  urn:urn-smith:core: 0.1.0",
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

const STANDARD_RULE = "urn:urn-smith:core:rule";

const use = (rule: string, args: string): string => {
  const name = rule.startsWith("urn:") || rule === "none" ? rule : `${STANDARD_RULE}:${rule}`;
  return (args.includes(":") ? [`- ${name}:`, ...args.split("\n").map((line) => `    ${line}`)] : [`- ${name}: ${args}`]).join("\n");
};

const CHECKED_ELSEWHERE = ["urn:urn-smith:contract-checking:rule:listed-place", "urn:urn-smith:contract-checking:rule:rule-arguments"];

const problems = (...uses: string[]): string[] =>
  checkContractFile("billing.contract.yaml", contract(uses.join("\n")))
    .filter((problem) => !CHECKED_ELSEWHERE.includes(problem.rule))
    .map((problem) => `${problem.path} ${problem.rule}`);

const found = (...uses: string[]): string[] =>
  checkContractFile("billing.contract.yaml", contract(uses.join("\n")))
    .filter((problem) => !CHECKED_ELSEWHERE.includes(problem.rule))
    .map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const AT = "/definitions/amount/rules";
const CONTRACT_CHECKING_URN = "urn:urn-smith:contract-checking";

test("a rule use names one rule with its arguments", () => {
  assert.deepEqual(
    problems(use("at-least-bound", "bound: 0"), use("at-most-fraction-digits", "digits: 2"), use("one-of-choices", "choices:\n  - 1\n  - 2.5"), use("distinct-items", "none"), use("required-properties", "flag: true\npart:\n  name: x")),
    [],
  );
});

test("two bounds on one side are refused at the rules, with the message of one-bound-per-side", () => {
  assert.deepEqual(found(use("at-least-bound", "bound: 0"), use("more-than-bound", "bound: 1")), [`${AT} ${CONTRACT_CHECKING_URN}:rule:one-bound-per-side: Must have at most one lower and one upper bound for each measure`]);
});

test("a lower bound above the upper bound is refused at the rules, with the message of bounds-in-order", () => {
  assert.deepEqual(found(use("at-least-bound", "bound: 10"), use("at-most-bound", "bound: 9")), [`${AT} ${CONTRACT_CHECKING_URN}:rule:bounds-in-order: Must have each lower bound at most its upper bound, and below it when either is exclusive`]);
});
