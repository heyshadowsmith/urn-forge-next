import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const contract = (operations: string): string =>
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
    "rules: {}",
    "operations:",
    ...operations.split("\n").map((line) => `  ${line}`),
    "",
  ].join("\n");

const operation = (name: string, outputs: string, body = "none", extra = ""): string =>
  [
    `${name}:`,
    "  description: Pays an invoice",
    "  intent: Settles what a customer owes",
    "  type-parameters: {}",
    "  input: payment",
    "  outputs:",
    ...outputs.split("\n").map((line) => `    ${line}`),
    "  rules: []",
    `  body: ${body}`,
    ...(extra === "" ? [] : extra.split("\n").map((line) => `  ${line}`)),
  ].join("\n");

const problems = (operations: string): string[] => checkContractFile("billing.contract.yaml", contract(operations)).map((problem) => `${problem.path} ${problem.rule}`);

const LANGUAGE = "urn:urn-forge:contract-language";
const STANDARD = "urn:urn-forge:standard:rule";
const ONE = "- result: {value: receipt, rules: [], when: always}";
const THREE = [
  "- refused: {value: none, rules: [], when: {greater-than: {left: {path: input.amount}, right: {path: input.owed}}}}",
  "- partial: {value: receipt, rules: [], when: {less-than: {left: {path: input.amount}, right: {path: input.owed}}}}",
  "- paid: {value: receipt, rules: [{required: {properties: [id]}}], when: otherwise}",
].join("\n");

test("an operation with its input, outputs, rules and body or none has no problems", () => {
  assert.deepEqual(problems(operation("pay", THREE)), []);
  assert.deepEqual(problems(operation("total", ONE, "{sum: {list: {path: input.lines}, of: {each: {item: line}, gives: {path: line.amount}}}}", "deprecated: true")), []);
  assert.deepEqual(problems(operation("pick", ONE.replace("receipt", "{list-of: {t: t}}"), "{value: {definition: {list-of: {t: decimal}}, is: [1, 2.5, -3]}}")), []);
});

test("an operation needs each field but deprecated", () => {
  assert.deepEqual(problems("pay: {}"), ["description", "intent", "type-parameters", "input", "outputs", "rules", "body"].map((field) => `/operations/pay/${field} ${STANDARD}:required`));
  assert.deepEqual(problems(operation("pay", ONE, "none", "emits: paid")), [`/operations/pay/emits ${LANGUAGE}:definition:operation`]);
  assert.deepEqual(problems(operation("otherwise", ONE)), [`/operations/otherwise ${LANGUAGE}:rule:not-reserved`]);
});

test("each output is one name with its value, rules and guard", () => {
  assert.deepEqual(problems(operation("pay", "[]")), [`/operations/pay/outputs ${STANDARD}:min-items`]);
  assert.deepEqual(problems(operation("pay", "- {}")), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`, `/operations/pay/outputs/0 ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(problems(operation("pay", "- result: {value: receipt, when: always}")), [`/operations/pay/outputs/0/result/rules ${STANDARD}:required`]);
  assert.deepEqual(problems(operation("pay", "- result: {value: receipt, rules: [], when: never}")), [
    `/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`,
    `/operations/pay/outputs/0/result/when ${STANDARD}:enum`,
  ]);
});

test("one output has always, and of several only the last has otherwise", () => {
  assert.deepEqual(problems(operation("pay", ONE.replace("always", "otherwise"))), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`]);
  assert.deepEqual(problems(operation("pay", THREE.replace("when: otherwise", "when: always"))), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`]);
  const swapped = THREE.split("\n").reverse().join("\n");
  assert.deepEqual(problems(operation("pay", swapped)), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`]);
});

test("an operation with a body has one output, named result, with always", () => {
  const body = "{path: input.amount}";
  assert.deepEqual(problems(operation("pay", THREE, body)), [`/operations/pay ${LANGUAGE}:rule:body-gives-result`]);
  assert.deepEqual(problems(operation("pay", ONE.replace("result", "receipt"), body)), [`/operations/pay ${LANGUAGE}:rule:body-gives-result`]);
});

test("a body is none or one entry of a YAML tree", () => {
  assert.deepEqual(problems(operation("pay", ONE, "nothing")), [`/operations/pay/body ${STANDARD}:enum`]);
  assert.deepEqual(problems(operation("pay", ONE, "{}")), [`/operations/pay/body ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(problems(operation("pay", ONE, "{add: {left: {decimal: 1}}, negate: {value: {decimal: 1}}}")), [`/operations/pay/body ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(problems(operation("pay", ONE, "{add: {left: {decimal: null}}}")), [`/operations/pay/body/add/left/decimal ${LANGUAGE}:definition:tree`]);
  assert.deepEqual(problems(operation("pay", ONE, "{Add: {}}")), [`/operations/pay/body/Add ${STANDARD}:pattern`]);
});
