import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const contract = (uses: string): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility: {callers: refuse-unknown}",
    `uses: ${uses}`,
    "definitions: {}",
    "rules: {}",
    "operations: {}",
    "",
  ].join("\n");

const problems = (uses: string): string[] => checkContractFile("billing.contract.yaml", contract(uses)).map((problem) => `${problem.path} ${problem.rule}`);

const PATTERN = "urn:urn-forge:standard:rule:pattern";

test("uses lists the URN of each part, each once", () => {
  assert.deepEqual(problems("[urn:urn-forge:core:operation:size, urn:urn-forge:standard:rule:minimum, urn:acme:catalog:definition:sku-code]"), []);
  assert.deepEqual(problems("[urn:urn-forge:core:operation:size, urn:urn-forge:core:operation:size]"), ["/uses urn:urn-forge:standard:rule:unique-items"]);
});

test("a URN names a namespace, a domain, a sort and a name", () => {
  for (const urn of ["urn:urn-forge:core:size", "urn:urn-forge:core:function:size", "urn:urn-forge:core:operation:Size", "urn:urn-forge:core:operation:size:extra", "URN:urn-forge:core:operation:size", "size"]) {
    assert.deepEqual(problems(`[${urn}]`), [`/uses/0 ${PATTERN}`], urn);
  }
});

test("uses is a list of strings", () => {
  assert.deepEqual(problems("{}"), ["/uses urn:urn-forge:contract-language:definition:uses"]);
  assert.deepEqual(problems("[7]"), ["/uses/0 urn:urn-forge:contract-language:definition:part-urn"]);
});
