import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./check-set.ts";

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
    "uses:",
    "  urn:urn-smith:core: 0.1.0",
    "definitions:",
    ...definitions,
    ...(rules.length === 0 ? ["rules: none"] : ["rules:", ...rules]),
    ...(operations.length === 0 ? ["operations: none"] : ["operations:", ...operations]),
    "",
  ].join("\n");

const found = (text: string): string[] => checkContractFile("billing.contract.yaml", text).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

test("check refuses a choice that holds a name of every object, at the choice", () => {
  const choices = (...given: string[]): string => contract(definition("state", "string", [{ [`${CORE}:one-of-choices`]: { choices: given } }]));
  const at = (index: number): string => `/definitions/state/rules/0/${CORE}:one-of-choices/choices/${String(index)} ${RULE}:free-key: Must not hold constructor, prototype or __proto__`;
  assert.deepEqual(found(choices("prototype", "open", "the constructor", "__proto__")), [at(0), at(2), at(3)]);
  assert.deepEqual(found(choices("proto", "Prototype")), []);
});

test("a pattern that is not an I-Regexp is refused at the pattern, with the message of i-regexp-pattern", () => {
  const pattern = (text: string): string[] => found(contract(definition("code", "string", [{ [`${CORE}:matches-pattern`]: { pattern: text } }])));
  const refused = `/definitions/code/rules/0/${CORE}:matches-pattern/pattern ${RULE}:i-regexp-pattern: Must be an I-Regexp (RFC 9485) with at most 2000 steps`;
  for (const text of ["(", "(?=a)a", "a*?", "(?<n>a)", "\\s", "a{2001}"]) assert.deepEqual(pattern(text), [refused], text);
  for (const text of ["^a$", "[a-z]+", ""]) assert.deepEqual(pattern(text), [], text);
});

test("a pattern that a rule of the contract itself takes is held to I-Regexp", () => {
  const rules = [
    "  matches-form:",
    "    description: The text has the form",
    "    intent: States the form of a text",
    "    applies-to:",
    "      - string",
    "    check: urn:acme:billing:operation:matches-form-check",
    "    failure-message: Must match {form}",
    "    fix: Write a text of the form {form}",
    "    severity: error",
  ];
  const operations = [
    "  matches-form-check:",
    "    description: True when the text has the form",
    "    intent: Checks the rule matches-form",
    "    type-parameters: none",
    "    input: urn:acme:billing:definition:form-check-input",
    "    outputs:",
    "      - result:",
    "          value: boolean",
    "          rules: none",
    "          when: always",
    "    rules: none",
  ];
  const uses = (form: string): string => contract([...definition("form-check-input", "object", [], { properties: { value: "string", form: "urn:urn-smith:core:definition:regex" } }), ...definition("code", "string", [{ "urn:acme:billing:rule:matches-form": { form } }])], rules, operations);
  assert.deepEqual(found(uses("[a-z]+")), []);
  assert.deepEqual(found(uses("(")).map((line) => line.split(": ")[0]), [`/definitions/code/rules/0/urn:acme:billing:rule:matches-form/form ${RULE}:i-regexp-pattern`]);
});

const amount = (...rules: unknown[]): string => contract(definition("amount", "decimal", rules));
const AT = "/definitions/amount/rules/0";

test("an argument that the rule does not take is refused at its path, with the message of rule-arguments", () => {
  assert.deepEqual(found(amount({ [`${CORE}:at-least-bound`]: { bound: 0, limit: 1 } })), [
    `${AT}/${CORE}:at-least-bound/limit ${RULE}:rule-arguments: Must give each parameter that the check of the rule needs, with a value of its type, and no other`,
  ]);
});

test("a rule at a place that its applies-to does not list is refused at its path, with the message of applies-to", () => {
  assert.deepEqual(found(amount({ [`${CORE}:at-least-characters`]: { count: 1 } })), [
    `${AT}/${CORE}:at-least-characters ${RULE}:listed-place: Must use the rule only at a place that its applies-to lists and that its check can read`,
  ]);
});
