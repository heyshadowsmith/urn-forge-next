import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFiles } from "./check-set.ts";

const RULE = "urn:urn-smith:contract-checking:rule";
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

const required = (...properties: string[]): unknown => [{ "urn:urn-smith:core:rule:required-properties": { properties } }];

const contract = (domain: string, uses: Record<string, string>, definitions: string[]) => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.0.0",
    "  description: A domain of the test",
    "  intent: Gives the test a contract",
    ...block({ uses: { "urn:urn-smith:core": "0.1.0", ...uses } }, 0),
    "definitions:",
    ...definitions,
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const CUSTOMER = definition("customer", { type: "object", properties: { number: "string", note: "string", tags: { "urn:urn-smith:core:definition:list-of": { t: "string" } } }, identifier: "number", rules: required("number", "tags") });
const customers = (identified = true): ReturnType<typeof contract> =>
  contract("customers", {}, identified ? CUSTOMER : definition("customer", { type: "object", properties: { number: "string" }, rules: required("number") }));

const found = (definitions: string[], uses: Record<string, string> = {}, others = [customers()]): string[] =>
  (checkContractFiles([contract("billing", uses, definitions), ...others])["billing.contract.yaml"] ?? []).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const object = (identifier: string): string[] => definition("invoice", { type: "object", properties: { number: "string", total: "decimal", note: "string", lines: { "urn:urn-smith:core:definition:list-of": { t: "decimal" } } }, identifier, rules: required("number", "total", "lines") });

test("an identifier that names no property is refused at its path, with the message of identifier-property", () => {
  assert.deepEqual(found(object("numbr")), [`/definitions/invoice/identifier ${RULE}:identifier-property: Must name a required property of the object that is a string or a decimal`]);
});

test("identifies that names a contract with no identifier is refused at its path, with the message of identified-contract", () => {
  const id = [...object("number"), ...definition("customer-id", { type: "string", identifies: "urn:acme:customers" })];
  assert.deepEqual(found(id, { "urn:acme:customers": "1.0.0" }, [customers(false)]), [`/definitions/customer-id/identifies ${RULE}:identified-contract: Must name a contract in uses that has a definition with an identifier`]);
});

const shapes = [...definition("circle", { type: "object", properties: { radius: "decimal" }, rules: required("radius") }), ...definition("square", { type: "object", properties: { side: "decimal", kind: "string" }, rules: required("side") })];
const union = (variants: Record<string, string>, fields: Record<string, unknown> = {}): string[] => definition("shape", { type: "union", variants, ...fields });
const NOT_AN_OBJECT = `${RULE}:tagged-variants: Must be an object with no property kind, because the union writes the name of the variant there`;

test("a variant that has the property kind is refused at its path, with the message of tagged-variants", () => {
  assert.deepEqual(found([...shapes, ...union({ circle: `${OWN}:circle`, square: `${OWN}:square` })]), [`/definitions/shape/variants/square ${NOT_AN_OBJECT}`]);
});

test("a variant that is not an object is refused, so a decimal, a union and a type parameter are too", () => {
  const inner = definition("inner", { type: "union", variants: { circle: `${OWN}:circle`, round: `${OWN}:circle` } });
  const variants = { circle: `${OWN}:circle`, amount: "decimal", note: "string", inner: `${OWN}:inner`, t: "t" };
  assert.deepEqual(found([...object("number"), ...shapes, ...inner, ...union(variants, { "type-parameters": { t: "any" } })]), [
    ...["amount", "note", "inner"].map((name) => `/definitions/shape/variants/${name} ${NOT_AN_OBJECT}`),
    `/definitions/shape/variants/t ${RULE}:tagged-variants: Must not be the type parameter t, because its type can have a property kind, and the union writes the name of the variant there`,
  ]);
});

test("only the contract-checking contract can have a union with no tag", () => {
  for (const untagged of [true, false]) {
    assert.deepEqual(found([...shapes, ...union({ circle: `${OWN}:circle`, round: `${OWN}:circle` }, { untagged })]), [
      `/definitions/shape/untagged ${RULE}:untagged-union: Must not be here, because each union has the tag kind`,
    ]);
  }
});

test("a contract that names its tag gets a problem at the tag", () => {
  assert.deepEqual(found([...shapes, ...union({ circle: `${OWN}:circle`, round: `${OWN}:circle` }, { tag: "kind" })]), ["/definitions/shape/tag urn:urn-smith:core:rule:known-key: Must not be here"]);
});

const map = (keys: unknown, fields: Record<string, unknown> = {}): string[] => definition("table", { type: "map", keys, values: "string", ...fields });
const NOT_TEXT = `/definitions/table/keys ${RULE}:string-keys: Must be string, or a definition that narrows string`;
const NUMBER = definition("number", { type: "decimal" });
const PAIR = definition("pair", { type: "object", properties: { x: "decimal" } });
const ENTRY = definition("entry", { type: "union", variants: { x: `${OWN}:pair`, y: `${OWN}:pair` } });

test("a map whose keys are not strings is refused at its keys, with the message of string-keys", () => {
  for (const keys of ["decimal", "boolean", `${OWN}:number`, `${OWN}:pair`, `${OWN}:entry`, { "urn:urn-smith:core:definition:list-of": { t: "string" } }]) {
    assert.deepEqual(found([...object("number"), ...map(keys), ...NUMBER, ...PAIR, ...ENTRY]), [NOT_TEXT], JSON.stringify(keys));
  }
  assert.deepEqual(found([...object("number"), ...map("k", { "type-parameters": { k: ["string"] } })]), [NOT_TEXT]);
});

test("a map whose keys are string, or a definition that narrows string, gives no problem", () => {
  const code = [...definition("code", { type: "string" }), ...definition("short-code", { type: `${OWN}:code` })];
  for (const keys of ["string", `${OWN}:code`, `${OWN}:short-code`]) assert.deepEqual(found([...object("number"), ...map(keys), ...code]), [], keys);
});

test("a map whose keys name no part gives only the problem of that name", () => {
  assert.deepEqual(found([...object("number"), ...map(`${OWN}:missing`)]).map((problem) => problem.split(": ")[0]), [`/definitions/table/keys ${RULE}:known-part`]);
});
