import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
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
    "  compatibility:",
    "    callers: refuse-unknown",
    "uses:",
    "  urn:acme:payments: 1.0.0",
    "  urn:urn-forge:core: 0.1.0",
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
    "        urn:urn-forge:core:definition:list-of:",
    "          t: decimal",
    "    rules:",
    "      - urn:urn-forge:core:rule:required:",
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

const LANGUAGE = "urn:urn-forge:contract-language";
const STANDARD = "urn:urn-forge:core:rule";
const ONE = ["- result:", "    value: urn:acme:payments:definition:receipt", "    rules: none", "    when: always"].join("\n");
const COMPARE = (word: string): string[] => ["    when:", `      urn:urn-forge:core:operation:${word}:`, "        left:", "          path: input.amount", "        right:", "          path: input.owed"];
const THREE = [
  "- refused:",
  "    value: none",
  "    rules: none",
  ...COMPARE("greater-than"),
  "- partial:",
  "    value: urn:acme:payments:definition:receipt",
  "    rules: none",
  ...COMPARE("less-than"),
  "- paid:",
  "    value: urn:acme:payments:definition:receipt",
  "    rules:",
  "      - urn:acme:payments:rule:has-id: none",
  "    when: otherwise",
].join("\n");

test("an operation with its input, outputs, rules and body or none has no problems", () => {
  assert.deepEqual(problems(operation("pay", THREE)), []);
  const sum = ["urn:urn-forge:core:operation:sum:", "  list:", "    path: input.lines", "  of:", "    each:", "      item: line", "    gives:", "      path: line"].join("\n");
  assert.deepEqual(problems(operation("total", ONE, sum, "deprecated: true")), []);
  const list = ONE.replace("value: urn:acme:payments:definition:receipt", "value:\n      urn:acme:payments:definition:list-of:\n        t: decimal");
  const literal = ["value:", "  definition:", "    urn:urn-forge:core:definition:list-of:", "      t: decimal", "  is:", "    - 1", "    - 2.5", "    - -3"].join("\n");
  assert.deepEqual(problems(operation("pick", list, literal)), []);
});

test("a literal in a body is a block list, and an empty one is none", () => {
  const literal = (is: string): string => ["value:", "  definition:", "    urn:urn-forge:core:definition:list-of:", "      t: decimal", `  is: ${is}`].join("\n");
  const list = ONE.replace("value: urn:acme:payments:definition:receipt", "value:\n      urn:acme:payments:definition:list-of:\n        t: decimal");
  assert.deepEqual(problems(operation("pick", list, literal("none"))), []);
  assert.deepEqual(problems(operation("pick", list, literal("[1, 2]"))), [`/operations/pick/body/value/is ${LANGUAGE}:rule:block-style`]);
});

test("an operation needs each field but deprecated", () => {
  assert.deepEqual(problems("pay:\n  deprecated: true"), ["description", "intent", "type-parameters", "input", "outputs", "rules", "body"].map((name) => `/operations/pay/${name} ${STANDARD}:required`));
  assert.deepEqual(problems(operation("pay", ONE, "none", "emits: paid")), [`/operations/pay/emits ${LANGUAGE}:definition:operation`]);
  assert.deepEqual(problems(operation("otherwise", ONE)), [`/operations/otherwise ${LANGUAGE}:rule:not-reserved`]);
});

test("each output is one name with its value, rules and guard", () => {
  assert.deepEqual(problems(operation("pay", "none")), [`/operations/pay/outputs ${STANDARD}:min-items`]);
  assert.deepEqual(problems(operation("pay", "- none")), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`, `/operations/pay/outputs/0 ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(problems(operation("pay", ONE.replace("    rules: none\n", ""))), [`/operations/pay/outputs/0/result/rules ${STANDARD}:required`]);
  assert.deepEqual(problems(operation("pay", ONE.replace("always", "never"))), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`, `/operations/pay/outputs/0/result/when ${STANDARD}:enum`]);
});

test("one output has always, and of several only the last has otherwise", () => {
  assert.deepEqual(problems(operation("pay", ONE.replace("always", "otherwise"))), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`]);
  assert.deepEqual(problems(operation("pay", THREE.replace("when: otherwise", "when: always"))), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`]);
  const [refused = "", partial = "", paid = ""] = THREE.split(/\n(?=- )/u);
  assert.deepEqual(problems(operation("pay", [paid, partial, refused].join("\n"))), [`/operations/pay/outputs ${LANGUAGE}:rule:guards-in-order`]);
});

test("an operation with a body has one output, named result, with always", () => {
  const body = "path: input.amount";
  assert.deepEqual(problems(operation("pay", THREE, body)), [`/operations/pay ${LANGUAGE}:rule:body-gives-result`]);
  assert.deepEqual(problems(operation("pay", ONE.replace("result", "receipt"), body)), [`/operations/pay ${LANGUAGE}:rule:body-gives-result`]);
});

test("a body is none or one entry of a YAML tree", () => {
  assert.deepEqual(problems(operation("pay", ONE, "nothing")), [`/operations/pay/body ${STANDARD}:enum`]);
  const two = ["add:", "  left:", "    decimal: 1", "negate:", "  value:", "    decimal: 1"].join("\n");
  assert.deepEqual(problems(operation("pay", ONE, two)), [`/operations/pay/body ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(problems(operation("pay", ONE, "add:\n  left:\n    decimal: null")), [`/operations/pay/body/add/left/decimal ${LANGUAGE}:definition:tree`]);
  assert.deepEqual(problems(operation("pay", ONE, "Add: none")), [`/operations/pay/body/Add ${STANDARD}:pattern`]);
});
