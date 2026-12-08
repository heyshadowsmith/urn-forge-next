import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const contract = (definitions: string): string =>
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

const LANGUAGE = "urn:urn-forge:contract-language";
const STANDARD = "urn:urn-forge:core:rule";

test("a definition of each kind with its structure has no problems", () => {
  const own = (name: string): string => `urn:acme:billing:definition:${name}`;
  const all = [
    definition("amount", "type: decimal"),
    definition("paid", "type: boolean"),
    definition("label", "type: string"),
    definition("line", `type: object\nproperties:\n  label: ${own("label")}\n  amount: ${own("amount")}\nidentifier: label\nrules:\n  - urn:urn-forge:core:rule:required:\n      properties:\n        - label`),
    definition("lines", `type: array\nitems: ${own("line")}`),
    definition("totals", `type: map\nkeys: ${own("label")}\nvalues: ${own("amount")}`),
    definition("payment", `type: union\ntag: kind\nvariants:\n  card: ${own("line")}\n  cash: ${own("line")}`),
    definition("price", `type: ${own("amount")}\ndeprecated: true\nidentifies: urn:acme:billing`),
    definition("list-of", "type: array\ntype-parameters:\n  t: any\nitems: t"),
    definition("pair", `type: object\ntype-parameters:\n  t: any\n  k:\n    - decimal\n    - string\nproperties:\n  left: t\n  right:\n    ${own("list-of")}:\n      t: k`),
    definition("run", "type: object\ntype-parameters:\n  t: any\nproperties:\n  step:\n    function:\n      takes:\n        total: t\n        item: t\n      gives: t"),
  ].join("\n");
  assert.deepEqual(rules(all), []);
});

test("a definition needs its description, intent, type, type parameters and rules", () => {
  assert.deepEqual(rules("amount:\n  deprecated: false"), ["description", "intent", "type", "type-parameters", "rules"].map((field) => `/definitions/amount/${field} ${STANDARD}:required`));
});

test("a definition with an unknown key is refused", () => {
  assert.deepEqual(rules(definition("amount", "type: decimal\nscale: 2")), [`/definitions/amount/scale ${LANGUAGE}:definition:definition`]);
});

test("a definition name is a name that no kind or reserved word takes", () => {
  for (const name of ["decimal", "map", "none", "always", "otherwise", "function", "any"]) {
    assert.deepEqual(rules(definition(name, "type: string")), [`/definitions/${name} ${LANGUAGE}:rule:not-reserved`], name);
  }
  assert.deepEqual(rules(definition("Amount", "type: string")), [`/definitions/Amount ${STANDARD}:pattern`]);
});

test("each kind has its structure and no other", () => {
  assert.deepEqual(rules(definition("a", "type: object")), [`/definitions/a ${LANGUAGE}:rule:structure-of-an-object`]);
  assert.deepEqual(rules(definition("a", "type: string\nproperties:\n  x: string")), [`/definitions/a ${LANGUAGE}:rule:structure-of-an-object`]);
  assert.deepEqual(rules(definition("a", "type: string\nidentifier: x")), [`/definitions/a ${LANGUAGE}:rule:structure-of-an-object`]);
  assert.deepEqual(rules(definition("a", "type: array")), [`/definitions/a ${LANGUAGE}:rule:structure-of-an-array`]);
  assert.deepEqual(rules(definition("a", "type: decimal\nitems: string")), [`/definitions/a ${LANGUAGE}:rule:structure-of-an-array`]);
  assert.deepEqual(rules(definition("a", "type: map\nvalues: string")), [`/definitions/a ${LANGUAGE}:rule:structure-of-a-map`]);
  assert.deepEqual(rules(definition("a", "type: string\nkeys: string")), [`/definitions/a ${LANGUAGE}:rule:structure-of-a-map`]);
  assert.deepEqual(rules(definition("a", "type: union")), [`/definitions/a ${LANGUAGE}:rule:structure-of-a-union`]);
  assert.deepEqual(rules(definition("a", "type: b\ntag: kind")), [`/definitions/a ${LANGUAGE}:rule:structure-of-a-union`]);
  assert.deepEqual(rules(definition("a", "type:\n  list-of:\n    t: string\nitems: string")), [`/definitions/a ${LANGUAGE}:rule:structure-of-an-array`]);
});

test("an object has at least one property, and a union at least two variants", () => {
  assert.deepEqual(rules(definition("a", "type: object\nproperties: none")), [`/definitions/a/properties ${STANDARD}:min-entries`]);
  assert.deepEqual(rules(definition("a", "type: union\nvariants:\n  x: string")), [`/definitions/a/variants ${STANDARD}:min-entries`]);
  assert.deepEqual(rules(definition("a", "type: object\nproperties:\n  Bad: string")), [`/definitions/a/properties/Bad ${STANDARD}:pattern`]);
});

test("a type is a name, or one generic definition with its type arguments", () => {
  assert.deepEqual(rules(definition("a", "type: 7")), [`/definitions/a/type ${LANGUAGE}:definition:type-expression`]);
  assert.deepEqual(rules(definition("a", "type:\n  list-of:\n    t: string\n  map-of:\n    t: string")), [`/definitions/a/type ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(rules(definition("a", "type: array\nitems:\n  - string")), [`/definitions/a/items ${LANGUAGE}:definition:type-expression`]);
  assert.deepEqual(rules(definition("a", "type: array\nitems:\n  list-of: string")), [`/definitions/a/items/list-of ${LANGUAGE}:definition:type-arguments`]);
});

test("a type parameter takes any, or a list of kinds, each once", () => {
  assert.deepEqual(rules(definition("a", "type: string\ntype-parameters:\n  t: all")), [`/definitions/a/type-parameters/t ${STANDARD}:enum`]);
  assert.deepEqual(rules(definition("a", "type: string\ntype-parameters:\n  t: none")), [`/definitions/a/type-parameters/t ${STANDARD}:enum`]);
  assert.deepEqual(rules(definition("a", "type: string\ntype-parameters:\n  t:\n    - string\n    - string")), [`/definitions/a/type-parameters/t ${STANDARD}:unique-items`]);
  assert.deepEqual(rules(definition("a", "type: string\ntype-parameters:\n  t:\n    - text")), [`/definitions/a/type-parameters/t/0 ${STANDARD}:enum`]);
  assert.deepEqual(rules(definition("a", "type: string\ntype-parameters:\n  any: any")), [`/definitions/a/type-parameters/any ${LANGUAGE}:rule:not-reserved`]);
});

test("identifies is the URN of a domain contract, and deprecated is a boolean", () => {
  assert.deepEqual(rules(definition("a", "type: string\nidentifies: urn:acme")), [`/definitions/a/identifies ${STANDARD}:pattern`]);
  assert.deepEqual(rules(definition("a", "type: string\ndeprecated: yes")), [`/definitions/a/deprecated ${LANGUAGE}:definition:deprecated`]);
});

test("rules is a list", () => {
  assert.deepEqual(rules(definition("a", "type: string\nrules:\n  urn:urn-forge:core:rule:minimum: none")), [`/definitions/a/rules ${LANGUAGE}:definition:rule-uses`]);
});
