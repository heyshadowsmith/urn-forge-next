import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./check-set.ts";

const FIXTURES = new URL("../../fixtures/test-contract-set/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));
const checkContractFile = (name: string, text: string) => checkContractFiles([{ name, text }, ...fixtures])[name] ?? [];

const contract = (operations: string): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "uses:",
    "  urn:acme:payments: 1.0.0",
    "  urn:urn-smith:core: 0.1.0",
    "definitions:",
    "  invoice:",
    "    description: An invoice",
    "    intent: Gives each operation an input to read",
    "    type: object",
    "    type-parameters: none",
    "    properties:",
    "      amount: decimal",
    "      owed: decimal",
    "      lines:",
    "        urn:urn-smith:core:definition:list-of:",
    "          t: decimal",
    "    rules:",
    "      - urn:urn-smith:core:rule:required-properties:",
    "          properties:",
    "            - amount",
    "            - owed",
    "            - lines",
    "rules: none",
    "operations:",
    ...operations.split("\n").map((line) => `  ${line}`),
    "",
  ].join("\n");

const field = (key: string, value: string): string[] => (value.startsWith("- ") || value.includes(":") ? [`${key}:`, ...value.split("\n").map((line) => `  ${line}`)] : [`${key}: ${value}`]);

const operation = (name: string, outputs: string, body = "none", extra = ""): string =>
  [
    `${name}:`,
    ...[
      "description: Pays an invoice",
      "intent: Settles what a customer owes",
      "type-parameters: none",
      "input: urn:acme:billing:definition:invoice",
      ...field("outputs", outputs),
      "rules: none",
      ...field("body", body),
      ...(extra === "" ? [] : extra.split("\n")),
    ].map((line) => `  ${line}`),
  ].join("\n");

const problems = (operations: string): string[] => checkContractFile("billing.contract.yaml", contract(operations)).map((problem) => `${problem.path} ${problem.rule}`);

const found = (operations: string): string[] => checkContractFile("billing.contract.yaml", contract(operations)).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const CONTRACT_CHECKING_URN = "urn:urn-smith:contract-checking";
const ONE = ["- result:", "    value: urn:acme:payments:definition:receipt", "    rules: none", "    when: always"].join("\n");
const CONDITION = (name: string): string[] => [`    when: urn:acme:billing:operation:${name}`];
const TRUTH = ["- result:", "    value: boolean", "    rules: none", "    when: always"].join("\n");
const THREE = [
  "- refused:",
  "    value: none",
  "    rules: none",
  ...CONDITION("is-refused"),
  "- partial:",
  "    value: urn:acme:payments:definition:receipt",
  "    rules: none",
  ...CONDITION("is-partial"),
  "- paid:",
  "    value: urn:acme:payments:definition:receipt",
  "    rules:",
  "      - urn:acme:payments:rule:has-id: none",
  "    when: otherwise",
].join("\n");

test("an operation with its input, outputs, rules and body or none has no problems", () => {
  assert.deepEqual(problems([operation("pay", THREE), operation("is-refused", TRUTH), operation("is-partial", TRUTH)].join("\n")), []);
  const sum = ["urn:urn-smith:core:operation:sum:", "  list:", "    path: input.lines", "  of:", "    each:", "      item: line", "    gives:", "      path: line"].join("\n");
  assert.deepEqual(problems(operation("total", ONE, sum, "deprecated: true")), []);
  const list = ONE.replace("value: urn:acme:payments:definition:receipt", "value:\n      urn:acme:payments:definition:list-of:\n        t: decimal");
  const literal = ["value:", "  definition:", "    urn:urn-smith:core:definition:list-of:", "      t: decimal", "  is:", "    - 1", "    - 2.5", "    - -3"].join("\n");
  assert.deepEqual(problems(operation("pick", list, literal)), []);
});

test("a literal in a body is a block list, and an empty one is none", () => {
  const literal = (is: string): string => ["value:", "  definition:", "    urn:urn-smith:core:definition:list-of:", "      t: decimal", `  is: ${is}`].join("\n");
  const list = ONE.replace("value: urn:acme:payments:definition:receipt", "value:\n      urn:acme:payments:definition:list-of:\n        t: decimal");
  assert.deepEqual(problems(operation("pick", list, literal("none"))), []);
  assert.deepEqual(problems(operation("pick", list, literal("[1, 2]"))), [`/operations/pick/body/value/is ${CONTRACT_CHECKING_URN}:rule:block-style`]);
});

test("outputs whose guards are out of order are refused at the outputs, with the message of guards-in-order", () => {
  assert.deepEqual(found(operation("pay", ONE.replace("always", "otherwise"))), [`/operations/pay/outputs ${CONTRACT_CHECKING_URN}:rule:guards-in-order: A single output has the guard always; with more, each names an operation and only the last has otherwise`]);
});

test("a body with several outputs is refused at the operation, with the message of body-gives-result", () => {
  assert.deepEqual(found(operation("pay", THREE, "path: input.amount")), [`/operations/pay ${CONTRACT_CHECKING_URN}:rule:body-gives-result: An operation with a body must have exactly one output, named result, with the guard always`]);
});
