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
const union = (variants: Record<string, string>, tag?: string): string[] => definition("shape", { type: "union", variants, ...(tag === undefined ? {} : { tag }) });

test("a variant that has the tag as a property is refused at its path, with the message of tagged-variants", () => {
  assert.deepEqual(found([...shapes, ...union({ circle: `${OWN}:circle`, square: `${OWN}:square` }, "kind")]), [`/definitions/shape/variants/square ${RULE}:tagged-variants: Must be an object that does not have the tag as a property`]);
});

test("a variant with the JSON type of another, in a union with no tag, is refused at its path, with the message of distinct-variants", () => {
  assert.deepEqual(found([...shapes, ...union({ circle: `${OWN}:circle`, square: `${OWN}:square` })]), [
    `/definitions/shape/variants/square ${RULE}:distinct-variants: Must have a JSON type that no other variant has, or the union needs a tag`,
  ]);
});

const map = (keys: unknown, fields: Record<string, unknown> = {}): string[] => definition("table", { type: "map", keys, values: "string", ...fields });
const NOT_TEXT = `/definitions/table/keys ${RULE}:string-keys: Must be string, or a definition that narrows string`;
const NUMBER = definition("number", { type: "decimal" });
const PAIR = definition("pair", { type: "object", properties: { x: "decimal" } });
const TEXT_OR_FLAG = definition("text-or-flag", { type: "union", variants: { text: "string", flag: "boolean" } });

test("a map whose keys are not strings is refused at its keys, with the message of string-keys", () => {
  for (const keys of ["decimal", "boolean", `${OWN}:number`, `${OWN}:pair`, `${OWN}:text-or-flag`, { "urn:urn-smith:core:definition:list-of": { t: "string" } }]) {
    assert.deepEqual(found([...object("number"), ...map(keys), ...NUMBER, ...PAIR, ...TEXT_OR_FLAG]), [NOT_TEXT], JSON.stringify(keys));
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
