import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-forge:contract-checking:rule";
const CORE = "urn:urn-forge:core:rule";
const OWN = "urn:acme:billing";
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
    "  urn:urn-forge:core: 0.1.0",
    "definitions:",
    ...definitions,
    ...(rules.length === 0 ? ["rules: none"] : ["rules:", ...rules]),
    ...(operations.length === 0 ? ["operations: none"] : ["operations:", ...operations]),
    "",
  ].join("\n");

const problems = (text: string): string[] => checkContractFile("billing.contract.yaml", text).map((problem) => `${problem.path} ${problem.rule}`);
const amount = (...rules: unknown[]): string => contract(definition("amount", "decimal", rules));
const AT = "/definitions/amount/rules/0";

test("a rule use gives each parameter of the rule, with a value of its type", () => {
  assert.deepEqual(problems(amount({ [`${CORE}:minimum`]: { bound: 0 } }, { [`${CORE}:enum`]: { choices: [1, 2.5] } })), []);
  assert.deepEqual(problems(contract(definition("code", "string", [{ [`${CORE}:enum`]: { choices: ["a", "b"] } }, { [`${CORE}:min-length`]: { count: 1 } }]))), []);
});

test("a rule use names only parameters of the rule, and gives each required one", () => {
  assert.deepEqual(problems(amount({ [`${CORE}:minimum`]: { bound: 0, limit: 1 } })), [`${AT}/${CORE}:minimum/limit ${RULE}:rule-arguments`]);
  assert.deepEqual(problems(amount({ [`${CORE}:minimum`]: "none" })), [`${AT}/${CORE}:minimum ${RULE}:rule-arguments`]);
});

test("each argument of a rule use has the type of its parameter", () => {
  assert.deepEqual(problems(amount({ [`${CORE}:minimum`]: { bound: "zero" } })), [`${AT}/${CORE}:minimum/bound ${RULE}:rule-arguments`]);
  assert.deepEqual(problems(amount({ [`${CORE}:enum`]: { choices: ["one"] } })), [`${AT}/${CORE}:enum/choices/0 ${RULE}:rule-arguments`]);
});

test("a rule applies only to the kinds and places that its applies-to lists", () => {
  assert.deepEqual(problems(amount({ [`${CORE}:min-length`]: { count: 1 } })), [`${AT}/${CORE}:min-length ${RULE}:applies-to`]);
  assert.deepEqual(problems(amount({ [`${CORE}:unique-items`]: "none" })), [`${AT}/${CORE}:unique-items ${RULE}:applies-to`]);
});

const ownRule = (appliesTo: string[], check: string): string[] => [
  "  positive:",
  "    description: A rule of the test",
  "    intent: Gives the test a rule of its own",
  "    applies-to:",
  ...appliesTo.map((place) => `      - ${place}`),
  `    check: ${OWN}:operation:${check}`,
  "    failure-message: Must be more than {floor}",
  "    fix: Use a value more than {floor}",
  "    severity: error",
];

const checkOperation = (name: string, input: string): string[] => [
  `  ${name}:`,
  "    description: A check of the test",
  "    intent: Checks the rule of the test",
  "    type-parameters: none",
  `    input: ${OWN}:definition:${input}`,
  "    outputs:",
  "      - result:",
  "          value: boolean",
  "          rules: none",
  "          when: always",
  "    rules: none",
  "    body: none",
];

const VALUE_INPUT = definition("value-input", "object", [{ [`${CORE}:required`]: { properties: ["value", "floor"] } }], { properties: { value: "decimal", floor: "decimal" } });
const OUTPUT_INPUT = definition("output-input", "object", [{ [`${CORE}:required`]: { properties: ["input", "output", "floor"] } }], { properties: { input: "decimal", output: "decimal", floor: "decimal" } });

const uses = (rules: unknown[]): string[] => [
  "  pay:",
  "    description: An operation of the test",
  "    intent: Uses the rule of the test",
  "    type-parameters: none",
  "    input: decimal",
  "    outputs:",
  "      - result:",
  "          value: decimal",
  "          rules:",
  ...block(rules, 12),
  "          when: always",
  "    rules: none",
  "    body: none",
];

test("the check of a rule takes the value of the place where a contract uses it", () => {
  const POSITIVE = `${OWN}:rule:positive`;
  const onValue = [...VALUE_INPUT, ...OUTPUT_INPUT];
  assert.deepEqual(problems(contract([...onValue, ...definition("amount", "decimal", [{ [POSITIVE]: { floor: 0 } }])], ownRule(["decimal"], "value-check"), checkOperation("value-check", "value-input"))), []);
  assert.deepEqual(problems(contract([...onValue, ...definition("amount", "decimal", [])], ownRule(["output"], "output-check"), [...checkOperation("output-check", "output-input"), ...uses([{ [POSITIVE]: { floor: 0 } }])])), []);
  const shape = definition("box", "object", [{ [POSITIVE]: { floor: 0 } }], { properties: { side: "decimal" } });
  assert.deepEqual(problems(contract([...onValue, ...shape], ownRule(["object"], "value-check"), checkOperation("value-check", "value-input"))), [`/definitions/box/rules/0/${POSITIVE} ${RULE}:applies-to`]);
  assert.deepEqual(problems(contract([...onValue, ...definition("amount", "decimal", [])], ownRule(["output"], "value-check"), [...checkOperation("value-check", "value-input"), ...uses([{ [POSITIVE]: { floor: 0 } }])])), [
    `/operations/pay/outputs/0/result/rules/0/${POSITIVE} ${RULE}:applies-to`,
  ]);
});
