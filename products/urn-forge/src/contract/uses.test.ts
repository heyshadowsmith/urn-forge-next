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
    "  compatibility:",
    "    callers: refuse-unknown",
    ...(uses !== "none" ? ["uses:", ...uses.split("\n").map((line) => `  ${line}`)] : [`uses: ${uses}`]),
    "definitions: none",
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const list = (...items: string[]): string => items.map((item) => `- ${item}`).join("\n");

const problems = (uses: string): string[] => checkContractFile("billing.contract.yaml", contract(uses)).map((problem) => `${problem.path} ${problem.rule}`);

const PATTERN = "urn:urn-forge:standard:rule:pattern";

test("uses lists the URN of each part, each once", () => {
  assert.deepEqual(problems(list("urn:urn-forge:core:operation:size", "urn:urn-forge:standard:rule:minimum", "urn:acme:catalog:definition:sku-code")), []);
  assert.deepEqual(problems(list("urn:urn-forge:core:operation:size", "urn:urn-forge:core:operation:size")), ["/uses urn:urn-forge:standard:rule:unique-items"]);
});

test("uses is none when the contract takes no part", () => {
  assert.deepEqual(problems("none"), []);
});

test("a URN names a namespace, a domain, a sort and a name", () => {
  for (const urn of ["urn:urn-forge:core:size", "urn:urn-forge:core:function:size", "urn:urn-forge:core:operation:Size", "urn:urn-forge:core:operation:size:extra", "URN:urn-forge:core:operation:size", "size"]) {
    assert.deepEqual(problems(list(urn)), [`/uses/0 ${PATTERN}`], urn);
  }
});

test("uses is a list of strings", () => {
  assert.deepEqual(problems("size: urn:urn-forge:core:operation:size"), ["/uses urn:urn-forge:contract-language:definition:uses"]);
  assert.deepEqual(problems(list("7")), ["/uses/0 urn:urn-forge:contract-language:definition:part-urn"]);
});
