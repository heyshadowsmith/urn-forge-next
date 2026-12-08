import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFile, checkContractFiles, type ContractFile } from "./header.ts";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));

const RULE = "urn:urn-forge:contract-language:rule";

const contract = (domain: string, uses: string, type = "string", version = "1.0.0"): ContractFile => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    `  version: ${version}`,
    "  description: A domain of the test",
    "  intent: Gives the test a contract to load",
    "  compatibility:",
    "    callers: refuse-unknown",
    ...(uses === "none" ? ["uses: none"] : ["uses:", ...uses.split("\n").map((line) => `  ${line}`)]),
    "definitions:",
    "  line:",
    "    description: One line",
    "    intent: Names one line",
    "    type: object",
    "    type-parameters: none",
    "    properties:",
    ...(type.includes("\n") ? ["      item:", ...type.split("\n").map((line) => `        ${line}`)] : [`      item: ${type}`]),
    "    rules: none",
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const problems = (files: ContractFile[], name = "billing.contract.yaml"): string[] => (checkContractFiles(files)[name] ?? []).map((problem) => `${problem.path} ${problem.rule}`);

test("each fixture contract passes the check", () => {
  const results = checkContractFiles(fixtures);
  for (const { name } of fixtures) assert.deepEqual(results[name], [], name);
});

test("a contract resolves the parts of each contract that it pins", () => {
  assert.deepEqual(problems([contract("billing", "urn:acme:catalog: 2.1.0", "urn:acme:catalog:definition:sku-code"), ...fixtures]), []);
});

test("a pinned contract must be in the set, at the pinned version", () => {
  const billing = (version: string): ContractFile => contract("billing", `urn:acme:catalog: ${version}`, "urn:acme:catalog:definition:sku-code");
  assert.deepEqual(problems([billing("2.1.0")]), [`/uses/urn:acme:catalog ${RULE}:loaded-contract`]);
  assert.deepEqual(checkContractFile("billing.contract.yaml", billing("2.1.0").text).map((problem) => problem.rule), [`${RULE}:loaded-contract`]);
  assert.deepEqual(problems([billing("2.0.0"), ...fixtures]), [`/uses/urn:acme:catalog ${RULE}:pinned-version`]);
});

test("a URN of another contract names a part that the contract holds", () => {
  assert.deepEqual(problems([contract("billing", "urn:acme:catalog: 2.1.0", "urn:acme:catalog:definition:sku"), ...fixtures]), [`/definitions/line/properties/item ${RULE}:known-part`]);
});

test("the type arguments of a generic definition of another contract name each of its type parameters once", () => {
  const priced = (argument: string): ContractFile => contract("billing", "urn:acme:money: 1.0.0", `urn:acme:money:definition:priced:\n  ${argument}`);
  assert.deepEqual(problems([priced("currency: string"), ...fixtures]), []);
  assert.deepEqual(problems([priced("money: string"), ...fixtures]), [`/definitions/line/properties/item/urn:acme:money:definition:priced ${RULE}:type-arguments-match`]);
});

test("each contract has one file in the set", () => {
  const files = [contract("billing", "none"), { ...contract("billing", "none"), name: "copy/billing.contract.yaml" }];
  assert.deepEqual(problems(files), []);
  assert.deepEqual(problems(files, "copy/billing.contract.yaml"), [`/contract ${RULE}:one-file-per-contract`]);
});

test("a contract may not use itself through other contracts", () => {
  const files = [contract("billing", "urn:acme:orders: 1.0.0", "urn:acme:orders:definition:line"), contract("orders", "urn:acme:billing: 1.0.0", "urn:acme:billing:definition:line")];
  assert.deepEqual(problems(files), [`/uses/urn:acme:orders ${RULE}:acyclic-uses`]);
  assert.deepEqual(problems(files, "orders.contract.yaml"), [`/uses/urn:acme:billing ${RULE}:acyclic-uses`]);
});

test("a pinned contract with a wrong shape reports its own problems, and its parts are not resolved", () => {
  const broken = { name: "orders.contract.yaml", text: contract("orders", "none").text.replace("    rules: none\n", "") };
  const files = [contract("billing", "urn:acme:orders: 1.0.0", "urn:acme:orders:definition:missing"), broken];
  assert.deepEqual(problems(files), []);
  assert.deepEqual(problems(files, "orders.contract.yaml"), [`/definitions/line/rules urn:urn-forge:standard:rule:required`]);
});
