import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-smith:contract-checking:rule";
const OWN = "urn:acme:billing";
const CHECKED_HERE = [`${RULE}:acyclic-parts`, `${RULE}:finite-definition`];
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const part = (name: string, fields: Record<string, unknown>): string[] => [`  ${name}:`, `    description: The ${name} of the test`, "    intent: Gives the test a part", ...block(fields, 4)];

const definition = (name: string, fields: Record<string, unknown>): string[] => part(name, { "type-parameters": "none", rules: "none", ...fields });

const contract = (definitions: string[], rules: string[] = [], operations: string[] = []): string =>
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
    "  urn:urn-smith:core: 0.1.0",
    ...(definitions.length === 0 ? ["definitions: none"] : ["definitions:", ...definitions]),
    ...(rules.length === 0 ? ["rules: none"] : ["rules:", ...rules]),
    ...(operations.length === 0 ? ["operations: none"] : ["operations:", ...operations]),
    "",
  ].join("\n");

const found = (text: string): string[] =>
  checkContractFile("billing.contract.yaml", text)
    .filter((problem) => CHECKED_HERE.includes(problem.rule))
    .map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const required = (...properties: string[]): unknown => [{ "urn:urn-smith:core:rule:required": { properties } }];

test("a definition that narrows itself is refused at its path, with the message of acyclic-parts", () => {
  assert.deepEqual(found(contract([...definition("a", { type: `${OWN}:definition:a` })])), [`/definitions/a ${RULE}:acyclic-parts: Must not reach the definition itself through other parts`]);
});

test("a definition that needs itself is refused at its path, with the message of finite-definition", () => {
  const node = definition("node", { type: "object", properties: { label: "string", next: `${OWN}:definition:node` }, rules: required("label", "next") });
  assert.deepEqual(found(contract(node)), [
    `/definitions/node ${RULE}:finite-definition: Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it`,
  ]);
});
