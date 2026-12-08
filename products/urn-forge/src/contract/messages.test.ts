import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-forge:contract-language:rule";
const OWN = "urn:acme:billing";
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const contract = (appliesTo: string[], message: string, fix: string): string =>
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
    "  floor-input:",
    "    description: The input of the check",
    "    intent: Gives the check its value and its floor",
    ...block({ type: "object", "type-parameters": "none", properties: { value: "decimal", input: "decimal", output: "decimal", floor: "decimal" } }, 4),
    "    rules:",
    ...block([{ "urn:urn-forge:core:rule:required": { properties: ["floor"] } }], 6),
    "rules:",
    "  positive:",
    "    description: A rule of the test",
    "    intent: Gives the test a message to check",
    ...block({ "applies-to": appliesTo, check: `${OWN}:operation:floor-check`, "failure-message": message, fix, severity: "error" }, 4),
    "operations:",
    "  floor-check:",
    "    description: A check of the test",
    "    intent: Checks the rule of the test",
    ...block({ "type-parameters": "none", input: `${OWN}:definition:floor-input`, outputs: [{ result: { value: "boolean", rules: "none", when: "always" } }], rules: "none", body: "none" }, 4),
    "",
  ].join("\n");

const problems = (appliesTo: string[], message: string, fix: string): string[] =>
  checkContractFile("billing.contract.yaml", contract(appliesTo, message, fix))
    .filter((problem) => problem.rule === `${RULE}:message-parameters`)
    .map((problem) => `${problem.path} ${problem.rule}`);

test("a failure message and a fix name only parameters of the rule", () => {
  assert.deepEqual(problems(["decimal"], "Must be more than {floor}", "Use {floor} or more"), []);
  assert.deepEqual(problems(["decimal"], "Must be more than {flor}", "Use {floor} or more"), [`/rules/positive/failure-message ${RULE}:message-parameters`]);
  assert.deepEqual(problems(["decimal"], "Must be more than {floor}", "Use more than {value}"), [`/rules/positive/fix ${RULE}:message-parameters`]);
});

test("the reserved names of each place where a rule applies are not parameters", () => {
  assert.deepEqual(problems(["operation"], "Must be more than {value}", "Use {floor} or more"), []);
  assert.deepEqual(problems(["output"], "Must be more than {input}", "Use {output}"), [`/rules/positive/failure-message ${RULE}:message-parameters`, `/rules/positive/fix ${RULE}:message-parameters`]);
});
