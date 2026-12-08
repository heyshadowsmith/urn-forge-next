import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const contract = (rules: string): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility: {callers: refuse-unknown}",
    "uses: []",
    "definitions:",
    "  amount:",
    "    description: An amount",
    "    intent: Bills an amount",
    "    type: decimal",
    "    type-parameters: {}",
    `    rules: ${rules}`,
    "rules: {}",
    "operations: {}",
    "",
  ].join("\n");

const problems = (rules: string): string[] => checkContractFile("billing.contract.yaml", contract(rules)).map((problem) => `${problem.path} ${problem.rule}`);

const AT = "/definitions/amount/rules";
const LANGUAGE = "urn:urn-forge:contract-language";

test("a rule use names one rule with its arguments", () => {
  assert.deepEqual(problems("[{minimum: {bound: 0}}, {scale: {digits: 2}}, {enum: {choices: [1, 2.5]}}, {unique-items: {}}, {shape: {flag: true, part: {name: x}}}]"), []);
});

test("a rule use with no rule or two rules is refused", () => {
  assert.deepEqual(problems("[{}]"), [`${AT}/0 ${LANGUAGE}:rule:one-entry`]);
  assert.deepEqual(problems("[{minimum: {bound: 0}, maximum: {bound: 9}}]"), [`${AT}/0 ${LANGUAGE}:rule:one-entry`]);
});

test("a rule use is a map from a rule name to a map of arguments", () => {
  assert.deepEqual(problems("[minimum]"), [`${AT}/0 ${LANGUAGE}:definition:rule-use`]);
  assert.deepEqual(problems("[{minimum: 0}]"), [`${AT}/0/minimum ${LANGUAGE}:definition:arguments`]);
  assert.deepEqual(problems("[{none: {}}]"), [`${AT}/0/none ${LANGUAGE}:rule:not-reserved`]);
  assert.deepEqual(problems("[{minimum: {Bound: 0}}]"), [`${AT}/0/minimum/Bound urn:urn-forge:standard:rule:pattern`]);
  assert.deepEqual(problems("[{minimum: {bound: null}}]"), [`${AT}/0/minimum/bound ${LANGUAGE}:definition:argument`]);
  assert.deepEqual(problems("[{enum: {choices: [1, null]}}]"), [`${AT}/0/enum/choices/1 ${LANGUAGE}:definition:argument`]);
});

test("each measure has at most one lower and one upper bound", () => {
  assert.deepEqual(problems("[{minimum: {bound: 0}}, {exclusive-minimum: {bound: 1}}]"), [`${AT} ${LANGUAGE}:rule:one-bound-per-side`]);
  assert.deepEqual(problems("[{max-length: {count: 5}}, {max-length: {count: 9}}]"), [`${AT} ${LANGUAGE}:rule:one-bound-per-side`]);
  assert.deepEqual(problems("[{minimum: {bound: 0}}, {min-length: {count: 1}}, {maximum: {bound: 9}}, {max-items: {count: 3}}]"), []);
});

test("each lower bound is at most the upper bound of the same measure", () => {
  assert.deepEqual(problems("[{minimum: {bound: 10}}, {maximum: {bound: 9.99999999999999999999}}]"), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems("[{minimum: {bound: 5}}, {maximum: {bound: 5}}]"), []);
  assert.deepEqual(problems("[{exclusive-minimum: {bound: 4.9}}, {exclusive-maximum: {bound: 5}}]"), []);
  assert.deepEqual(problems("[{min-entries: {count: 4}}, {max-entries: {count: 3}}]"), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems("[{min-length: {count: 4}}, {max-items: {count: 3}}]"), []);
});

test("a bound that is missing or not a number breaks the order", () => {
  assert.deepEqual(problems("[{minimum: {bound: '1'}}, {maximum: {bound: 9}}]"), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems("[{minimum: {}}, {maximum: {bound: 9}}]"), [`${AT} ${LANGUAGE}:rule:bounds-in-order`]);
  assert.deepEqual(problems("[{minimum: {}}]"), []);
});

test("an exclusive bound must be below the bound on the other side", () => {
  for (const pair of ["[{exclusive-minimum: {bound: 5}}, {exclusive-maximum: {bound: 5}}]", "[{minimum: {bound: 5}}, {exclusive-maximum: {bound: 5}}]", "[{exclusive-minimum: {bound: 5}}, {maximum: {bound: 5}}]"]) {
    assert.deepEqual(problems(pair), [`${AT} ${LANGUAGE}:rule:bounds-in-order`], pair);
  }
});
