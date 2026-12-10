import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFiles } from "./header.ts";

const RULE = "urn:urn-forge:contract-language:rule";
const OWN = "urn:acme:billing:definition";
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const definition = (name: string, fields: Record<string, unknown>): string[] => [
  `  ${name}:`,
  `    description: The ${name} of the test`,
  "    intent: Gives the test a definition",
  ...block({ "type-parameters": "none", rules: "none", ...fields }, 4),
];

const required = (...properties: string[]): unknown => [{ "urn:urn-forge:core:rule:required": { properties } }];

const contract = (domain: string, uses: Record<string, string>, definitions: string[]) => ({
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
    ...block({ uses: { "urn:urn-forge:core": "0.1.0", ...uses } }, 0),
    "definitions:",
    ...definitions,
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const CUSTOMER = definition("customer", { type: "object", properties: { number: "string", note: "string", tags: { "urn:urn-forge:core:definition:list-of": { t: "string" } } }, identifier: "number", rules: required("number", "tags") });
const customers = (identified = true): ReturnType<typeof contract> =>
  contract("customers", {}, identified ? CUSTOMER : definition("customer", { type: "object", properties: { number: "string" }, rules: required("number") }));

const problems = (definitions: string[], uses: Record<string, string> = {}, others = [customers()]): string[] =>
  (checkContractFiles([contract("billing", uses, definitions), ...others])["billing.contract.yaml"] ?? []).map((problem) => `${problem.path} ${problem.rule}`);

const object = (identifier: string): string[] => definition("invoice", { type: "object", properties: { number: "string", total: "decimal", note: "string", lines: { "urn:urn-forge:core:definition:list-of": { t: "decimal" } } }, identifier, rules: required("number", "total", "lines") });

test("an identifier names a required property that is a string or a decimal", () => {
  assert.deepEqual(problems(object("number")), []);
  assert.deepEqual(problems(object("total")), []);
  assert.deepEqual(problems(object("numbr")), [`/definitions/invoice/identifier ${RULE}:identifier-property`]);
  assert.deepEqual(problems(object("note")), [`/definitions/invoice/identifier ${RULE}:identifier-property`]);
  assert.deepEqual(problems(object("lines")), [`/definitions/invoice/identifier ${RULE}:identifier-property`]);
});

test("identifies names a contract in uses that has a definition with an identifier", () => {
  const id = [...object("number"), ...definition("customer-id", { type: "string", identifies: "urn:acme:customers" })];
  assert.deepEqual(problems(id, { "urn:acme:customers": "1.0.0" }), []);
  assert.deepEqual(problems(id), [`/definitions/customer-id/identifies ${RULE}:identified-contract`]);
  assert.deepEqual(problems(id, { "urn:acme:customers": "1.0.0" }, [customers(false)]), [`/definitions/customer-id/identifies ${RULE}:identified-contract`]);
  assert.deepEqual(problems([...object("number"), ...definition("invoice-id", { type: "string", identifies: "urn:acme:billing" })]), []);
});

const shapes = [...definition("circle", { type: "object", properties: { radius: "decimal" }, rules: required("radius") }), ...definition("square", { type: "object", properties: { side: "decimal", kind: "string" }, rules: required("side") })];
const union = (variants: Record<string, string>, tag?: string): string[] => definition("shape", { type: "union", variants, ...(tag === undefined ? {} : { tag }) });

test("with a tag, each variant is an object that does not have the tag as a property", () => {
  assert.deepEqual(problems([...shapes, ...union({ circle: `${OWN}:circle`, square: `${OWN}:square` }, "shape")]), []);
  assert.deepEqual(problems([...shapes, ...union({ circle: `${OWN}:circle`, label: "string" }, "shape")]), [`/definitions/shape/variants/label ${RULE}:tagged-variants`]);
  assert.deepEqual(problems([...shapes, ...union({ circle: `${OWN}:circle`, square: `${OWN}:square` }, "kind")]), [`/definitions/shape/variants/square ${RULE}:tagged-variants`]);
});

test("with no tag, no two variants have the same JSON type", () => {
  assert.deepEqual(problems([...shapes, ...union({ circle: `${OWN}:circle`, label: "string", size: "decimal" })]), []);
  assert.deepEqual(problems([...shapes, ...union({ circle: `${OWN}:circle`, square: `${OWN}:square` })]), [`/definitions/shape/variants/square ${RULE}:distinct-variants`]);
  assert.deepEqual(problems([...shapes, ...union({ exact: "decimal", rounded: "decimal" })]), [`/definitions/shape/variants/rounded ${RULE}:distinct-variants`]);
});
