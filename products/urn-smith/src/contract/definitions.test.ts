import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./check-set.ts";

const contract = (definitions: string): string =>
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
    ...definitions.split("\n").map((line) => `  ${line}`),
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const definition = (name: string, fields: string): string => {
  const defaults = ["description: A value", "intent: Names a value", "type-parameters: none", "rules: none"].filter((line) => !fields.includes(`${line.split(":")[0] ?? ""}:`));
  return [`${name}:`, ...[...defaults, ...fields.split("\n")].map((line) => `  ${line}`)].join("\n");
};

const rules = (definitions: string): string[] => checkContractFile("billing.contract.yaml", contract(definitions)).map((problem) => `${problem.path} ${problem.rule}`);

const found = (definitions: string): string[] => checkContractFile("billing.contract.yaml", contract(definitions)).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const CONTRACT_CHECKING_URN = "urn:urn-smith:contract-checking";
const STANDARD = "urn:urn-smith:core:rule";

test("a definition of each kind with its structure has no problems", () => {
  const own = (name: string): string => `urn:acme:billing:definition:${name}`;
  const all = [
    definition("amount", "type: decimal"),
    definition("paid", "type: boolean"),
    definition("label", "type: string"),
    definition("line", `type: object\nproperties:\n  label: ${own("label")}\n  amount: ${own("amount")}\nidentifier: label\nrules:\n  - urn:urn-smith:core:rule:required-properties:\n      properties:\n        - label`),
    definition("lines", `type: array\nitems: ${own("line")}`),
    definition("totals", `type: map\nkeys: ${own("label")}\nvalues: ${own("amount")}`),
    definition("payment", `type: union\nvariants:\n  card: ${own("line")}\n  cash: ${own("line")}`),
    definition("price", `type: ${own("amount")}\ndeprecated: true\nidentifies: urn:acme:billing`),
    definition("list-of", "type: array\ntype-parameters:\n  t: any\nitems: t"),
    definition("pair", `type: object\ntype-parameters:\n  t: any\n  k:\n    - decimal\n    - string\nproperties:\n  left: t\n  right:\n    ${own("list-of")}:\n      t: k\nrules:\n  - urn:urn-smith:core:rule:required-properties:\n      properties: none`),
  ].join("\n");
  assert.deepEqual(rules(all), []);
});

test("a reserved name is refused at its path, with the message of not-reserved", () => {
  assert.deepEqual(found(definition("decimal", "type: string")), [`/definitions/decimal ${CONTRACT_CHECKING_URN}:rule:not-reserved: Key "decimal": Must not be a kind or one of none, always, otherwise and any`]);
});

test("a function type is refused at its property, and a definition can have the name function", () => {
  const text = definition("run", "type: object\nproperties:\n  step:\n    function:\n      takes:\n        total: decimal\n      gives: decimal\nrules:\n  - urn:urn-smith:core:rule:required-properties:\n      properties: none");
  assert.deepEqual(rules(`${text}\n${definition("list", "type:\n  urn:urn-smith:core:definition:list-of:\n    t: string")}`), [`/definitions/run/properties/step/function ${CONTRACT_CHECKING_URN}:rule:known-part`]);
  assert.deepEqual(rules(definition("function", 'type: decimal\nrules:\n  - urn:urn-smith:core:rule:at-least-bound:\n      bound: 0')), []);
});

test("a kind without its structure is refused at the definition, with the message of its structure", () => {
  assert.deepEqual(found(definition("a", "type: object")), [`/definitions/a ${CONTRACT_CHECKING_URN}:rule:structure-of-an-object: Must have properties, because its type is object`]);
  assert.deepEqual(found(definition("a", "type: array")), [`/definitions/a ${CONTRACT_CHECKING_URN}:rule:structure-of-an-array: Must have items, because its type is array`]);
  assert.deepEqual(found(definition("a", "type: map\nvalues: string")), [`/definitions/a ${CONTRACT_CHECKING_URN}:rule:structure-of-a-map: Must have keys, because its type is map`]);
  assert.deepEqual(found(definition("a", "type: union")), [`/definitions/a ${CONTRACT_CHECKING_URN}:rule:structure-of-a-union: Must have variants, because its type is union`]);
});

test("a union of one variant is refused at its variants, with the message of at-least-entries", () => {
  assert.deepEqual(found(definition("a", "type: union\nvariants:\n  x: string")), [`/definitions/a/variants ${STANDARD}:at-least-entries: Must have 2 or more variants`]);
});

test("a type of two generic definitions is refused at its type, with the message of one-entry", () => {
  assert.deepEqual(found(definition("a", "type:\n  list-of:\n    t: string\n  map-of:\n    t: string")), [`/definitions/a/type ${CONTRACT_CHECKING_URN}:rule:one-entry: Must be one name with its value`]);
});

test("a type parameter that takes one kind twice is refused at its path, with the message of distinct-items", () => {
  assert.deepEqual(found(definition("a", "type: string\ntype-parameters:\n  t:\n    - string\n    - string")), [`/definitions/a/type-parameters/t/1 ${STANDARD}:distinct-items: Must not have an item two times: this item is also at index 0`]);
});
