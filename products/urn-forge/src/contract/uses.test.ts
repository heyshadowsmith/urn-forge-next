import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const ISSUE = "urn:urn-forge:core:issue";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));
const checkContractFile = (name: string, text: string) => checkContractFiles([{ name, text }, ...fixtures])[name] ?? [];

const contract = (uses: string, type = "urn:acme:catalog:definition:sku-code"): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility:",
    "    callers: refuse-unknown",
    ...(uses === "none" ? ["uses: none"] : ["uses:", ...uses.split("\n").map((line) => `  ${line}`)]),
    "definitions:",
    "  line:",
    "    description: One line of an invoice",
    "    intent: Bills one product once",
    `    type: ${type}`,
    "    type-parameters: none",
    "    rules: none",
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const problems = (uses: string, type?: string): string[] => checkContractFile("billing.contract.yaml", contract(uses, type)).map((problem) => `${problem.path} ${problem.rule}`);

const LANGUAGE = "urn:urn-forge:contract-checking";

test("uses pins the version of each other contract that this contract names", () => {
  assert.deepEqual(problems("urn:acme:catalog: 2.1.0"), []);
  assert.deepEqual(problems("none", "string"), []);
});

test("each entry is a contract URN with an exact version", () => {
  assert.deepEqual(problems("urn:acme: 2.1.0"), ["/uses/urn:acme urn:urn-forge:core:rule:pattern"]);
  assert.deepEqual(problems("urn:acme:catalog:definition:sku-code: 2.1.0"), ["/uses/urn:acme:catalog:definition:sku-code urn:urn-forge:core:rule:pattern"]);
  for (const version of ["'2'", "2.1.0-beta", "^2.1.0"]) {
    assert.deepEqual(problems(`urn:acme:catalog: ${version}`), ["/uses/urn:acme:catalog urn:urn-forge:core:rule:pattern"], version);
  }
});

test("a URN of another contract needs its contract in uses", () => {
  assert.deepEqual(problems("none"), [`/definitions/line/type ${LANGUAGE}:rule:listed-contract`]);
});

test("each contract in uses is another contract that this contract names", () => {
  assert.deepEqual(problems("urn:acme:catalog: 2.1.0\nurn:acme:shipments: 1.0.0"), [`/uses/urn:acme:shipments ${LANGUAGE}:rule:named-contract`]);
  assert.deepEqual(problems("urn:acme:billing: 1.0.0", "string"), [`/uses/urn:acme:billing ${LANGUAGE}:rule:named-contract`]);
});

test("uses is a map", () => {
  assert.deepEqual(problems("- urn:acme:catalog"), [`/uses ${ISSUE}:type`]);
});
