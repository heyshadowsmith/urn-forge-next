import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));
const checkContractFile = (name: string, text: string) => checkContractFiles([{ name, text }, ...fixtures])[name] ?? [];

const contract = (uses: string, type: string): string =>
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

const found = (uses: string, type: string): string[] => checkContractFile("billing.contract.yaml", contract(uses, type)).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

test("a contract in uses that no part names is refused at its path, with the message of named-contract", () => {
  assert.deepEqual(found("urn:acme:catalog: 2.1.0\nurn:acme:shipments: 1.0.0", "urn:acme:catalog:definition:sku-code"), [
    "/uses/urn:acme:shipments urn:urn-forge:contract-checking:rule:named-contract: Must be another contract whose parts this contract names",
  ]);
});
