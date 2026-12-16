import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-smith:contract-checking:rule";
const CORE = "urn:urn-smith:core:rule";
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const definition = (name: string, type: unknown, rules: unknown[], extra: Record<string, unknown> = {}): string[] => [
  `  ${name}:`,
  `    description: The ${name} of the test`,
  "    intent: Gives the rules a place to apply",
  ...block({ type, "type-parameters": "none", ...extra }, 4),
  ...(rules.length === 0 ? ["    rules: none"] : ["    rules:", ...block(rules, 6)]),
];

const contract = (definitions: string[], rules: string[] = [], operations: string[] = []): string =>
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
    "  urn:urn-smith:core: 0.1.0",
    "definitions:",
    ...definitions,
    ...(rules.length === 0 ? ["rules: none"] : ["rules:", ...rules]),
    ...(operations.length === 0 ? ["operations: none"] : ["operations:", ...operations]),
    "",
  ].join("\n");

const found = (text: string): string[] => checkContractFile("billing.contract.yaml", text).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);
const amount = (...rules: unknown[]): string => contract(definition("amount", "decimal", rules));
const AT = "/definitions/amount/rules/0";

test("an argument that the rule does not take is refused at its path, with the message of rule-arguments", () => {
  assert.deepEqual(found(amount({ [`${CORE}:minimum`]: { bound: 0, limit: 1 } })), [
    `${AT}/${CORE}:minimum/limit ${RULE}:rule-arguments: Must give each parameter that the check of the rule needs, with a value of its type, and no other`,
  ]);
});

test("a rule at a place that its applies-to does not list is refused at its path, with the message of applies-to", () => {
  assert.deepEqual(found(amount({ [`${CORE}:min-length`]: { count: 1 } })), [
    `${AT}/${CORE}:min-length ${RULE}:applies-to: Must use the rule only at a place that its applies-to lists and that its check can read`,
  ]);
});
