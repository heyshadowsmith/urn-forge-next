import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles, type ContractFile } from "./check-set.ts";

const FIXTURES = new URL("../../fixtures/test-contract-set/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));

const RULE = "urn:urn-smith:contract-checking:rule";

const contract = (domain: string, uses: string, type = "string", version = "1.0.0"): ContractFile => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    `  version: ${version}`,
    "  description: A domain of the test",
    "  intent: Gives the test a contract to load",
    "uses:",
    "  urn:urn-smith:core: 0.1.0",
    ...(uses === "none" ? [] : uses.split("\n").map((line) => `  ${line}`)),
    "definitions:",
    "  line:",
    "    description: One line",
    "    intent: Names one line",
    "    type: object",
    "    type-parameters: none",
    "    properties:",
    ...(type.includes("\n") ? ["      item:", ...type.split("\n").map((line) => `        ${line}`)] : [`      item: ${type}`]),
    "    rules:",
    "      - urn:urn-smith:core:rule:required-properties:",
    "          properties:",
    "            - item",
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const listOf = (domain: string): string => `urn:urn-smith:core:definition:list-of:\n  t: urn:acme:${domain}:definition:line`;

const problems = (files: ContractFile[], name = "billing.contract.yaml"): string[] => (checkContractFiles(files)[name] ?? []).map((problem) => `${problem.path} ${problem.rule}`);
const found = (files: ContractFile[], name = "billing.contract.yaml"): string[] => (checkContractFiles(files)[name] ?? []).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

test("each fixture contract passes the check", () => {
  const results = checkContractFiles(fixtures);
  for (const { name } of fixtures) assert.deepEqual(results[name], [], name);
});

test("a contract resolves the parts of each contract that it pins", () => {
  assert.deepEqual(problems([contract("billing", "urn:acme:catalog: 2.1.0", "urn:acme:catalog:definition:sku-code"), ...fixtures]), []);
});

const catalog = (version: string): ContractFile => contract("billing", `urn:acme:catalog: ${version}`, "urn:acme:catalog:definition:sku-code");

test("a pinned contract that is not in the set is refused at its path, with the message of loaded-contract", () => {
  assert.deepEqual(found([catalog("2.1.0")]), [`/uses/urn:acme:catalog ${RULE}:loaded-contract: Must give the file of urn:acme:catalog with the contract`]);
});

test("a pinned contract at another version is refused at its path, with the message of pinned-version", () => {
  assert.deepEqual(found([catalog("2.0.0"), ...fixtures]), [`/uses/urn:acme:catalog ${RULE}:pinned-version: Must pin the version of urn:acme:catalog that is given, 2.1.0`]);
});

test("a second file of a contract is refused at its path, with the message of one-file-per-contract", () => {
  const files = [contract("billing", "none"), { ...contract("billing", "none"), name: "copy/billing.contract.yaml" }];
  assert.deepEqual(found(files, "copy/billing.contract.yaml"), [`/contract ${RULE}:one-file-per-contract: Must be the only file of urn:acme:billing in the set`]);
});

test("a contract that uses itself through another is refused at its path, with the message of acyclic-uses", () => {
  const files = [contract("billing", "urn:acme:orders: 1.0.0", listOf("orders")), contract("orders", "urn:acme:billing: 1.0.0", listOf("billing"))];
  assert.deepEqual(found(files), [`/uses/urn:acme:orders ${RULE}:acyclic-uses: Must not use urn:acme:orders, which uses this contract in turn`]);
});
