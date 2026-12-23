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

const operation = (name: string, outputs: string, extra = ""): string =>
  [
    `${name}:`,
    ...[
      "description: Pays an invoice",
      "intent: Settles what a customer owes",
      "type-parameters: none",
      "input: urn:acme:billing:definition:invoice",
      ...field("outputs", outputs),
      "rules: none",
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

test("an operation with its input, outputs and rules has no problems", () => {
  assert.deepEqual(problems([operation("pay", THREE), operation("is-refused", TRUTH), operation("is-partial", TRUTH)].join("\n")), []);
  assert.deepEqual(problems(operation("total", ONE, "deprecated: true")), []);
  const list = ONE.replace("value: urn:acme:payments:definition:receipt", "value:\n      urn:acme:payments:definition:list-of:\n        t: decimal");
  assert.deepEqual(problems(operation("pick", list)), []);
});

test("outputs whose guards are out of order are refused at the outputs, with the message of guards-in-order", () => {
  assert.deepEqual(found(operation("pay", ONE.replace("always", "otherwise"))), [`/operations/pay/outputs ${CONTRACT_CHECKING_URN}:rule:guards-in-order: A single output has the guard always; with more, each names an operation and only the last has otherwise`]);
});

test("an operation with a body is refused at its body, with a fix that points to the implementation", () => {
  const NO_BODY = "Must not have a body, because a contract holds no implementation";
  const FIX = "Remove body, and write the logic of the operation in the implementation";
  for (const body of ["body: none", "body:\n  path: input.amount"]) {
    const [problem, ...others] = checkContractFile("billing.contract.yaml", contract(operation("pay", ONE, body)));
    assert.deepEqual(others, []);
    assert.deepEqual([problem?.path, problem?.rule, problem?.message, problem?.fix], ["/operations/pay/body", "urn:urn-smith:core:rule:known-key", NO_BODY, FIX]);
  }
});

test("a body key that belongs to no operation is refused as each other unknown key is", () => {
  const extra = checkContractFile("billing.contract.yaml", contract(operation("pay", ONE)).replace("      amount: decimal\n", "      amount: decimal\n").replace("rules: none\noperations:", "    body: none\nrules: none\noperations:"));
  assert.deepEqual(extra.map(({ path, rule, message }) => `${path} ${rule}: ${message}`), ["/definitions/invoice/body urn:urn-smith:core:rule:known-key: Must not be here"]);
});

test("a function type is refused as an unknown part at each place that takes a type", () => {
  const unknown = (operations: string): string[] => problems(operations).filter((line) => !line.startsWith("/uses/"));
  const taken = "function:\n  takes: none\n  gives: decimal";
  const value = ONE.replace("value: urn:acme:payments:definition:receipt", `value:\n      ${taken.replaceAll("\n", "\n      ")}`);
  assert.deepEqual(unknown(operation("pick", value)), ["/operations/pick/outputs/0/result/value/function urn:urn-smith:contract-checking:rule:known-part"]);
  const argument = ONE.replace("value: urn:acme:payments:definition:receipt", `value:\n      urn:acme:payments:definition:list-of:\n        t:\n          ${taken.replaceAll("\n", "\n          ")}`);
  assert.deepEqual(unknown(operation("pick", argument)), ["/operations/pick/outputs/0/result/value/urn:acme:payments:definition:list-of/t/function urn:urn-smith:contract-checking:rule:known-part"]);
  const input = operation("pick", ONE).replace("input: urn:acme:billing:definition:invoice", `input:\n    ${taken.replaceAll("\n", "\n    ")}`);
  assert.deepEqual(unknown(input), ["/operations/pick/input/function urn:urn-smith:contract-checking:rule:known-part"]);
});
