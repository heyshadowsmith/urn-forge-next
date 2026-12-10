import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const RULE = "urn:urn-forge:contract-language:rule";

const contract = (domain: string, uses: string[], definitions: string[]) => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.0.0",
    "  description: A domain of the test",
    "  intent: Gives the test a contract",
    "  compatibility:",
    "    callers: refuse-unknown",
    ...(uses.length === 0 ? ["uses: none"] : ["uses:", ...uses.map((urn) => `  ${urn}: 1.0.0`)]),
    "definitions:",
    ...definitions,
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const definition = (name: string, type: string, deprecated = false): string[] => [
  `  ${name}:`,
  `    description: The ${name} of the test`,
  "    intent: Gives the test a definition",
  `    type: ${type}`,
  "    type-parameters: none",
  "    rules: none",
  ...(deprecated ? ["    deprecated: true"] : []),
];

const CATALOG = contract("catalog", [], [...definition("sku", "string", true), ...definition("code", "string")]);

const found = (files: ReturnType<typeof contract>[]): string[] => (checkContractFiles(files)["billing.contract.yaml"] ?? []).map((problem) => `${problem.path} ${problem.rule} ${problem.severity}`);

test("naming a deprecated part of another contract gives a warning", () => {
  assert.deepEqual(found([contract("billing", ["urn:acme:catalog"], definition("line", "urn:acme:catalog:definition:sku")), CATALOG]), [`/definitions/line/type ${RULE}:deprecated-part warning`]);
  assert.deepEqual(found([contract("billing", ["urn:acme:catalog"], definition("line", "urn:acme:catalog:definition:code")), CATALOG]), []);
});

test("naming a deprecated part of the same contract gives no warning", () => {
  assert.deepEqual(found([contract("billing", [], [...definition("old", "string", true), ...definition("line", "urn:acme:billing:definition:old")])]), []);
});

test("every other problem is an error", () => {
  assert.deepEqual(found([contract("billing", ["urn:acme:catalog"], definition("line", "urn:acme:catalog:definition:skus")), CATALOG]), [`/definitions/line/type ${RULE}:known-part error`]);
});
