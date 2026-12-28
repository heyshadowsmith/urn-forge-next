import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./check-set.ts";
import { listed, nameFor } from "./explain.ts";

const CORE = "urn:urn-smith:core";
const OWN = "urn:acme:shop:definition";
const ABOUT = { description: "A part", intent: "Gives the test a part" };

const told = (definitions: Record<string, object>): string[] => {
  const parts = Object.fromEntries(Object.entries(definitions).map(([name, given]) => [name, { ...ABOUT, "type-parameters": "none", rules: "none", ...given }]));
  const uses = JSON.stringify(definitions).includes(CORE) ? { [CORE]: "0.1.0" } : "none";
  const text = stringify({ contract: { namespace: "acme", domain: "shop", version: "1.0.0", ...ABOUT }, uses, definitions: parts, rules: "none", operations: "none" });
  return checkContractFile("shop.contract.yaml", text).map(({ path, message, fix }) => [path, message, fix].join(" | "));
};
const NAME = "Must be lowercase words joined by hyphens";
const rule = (name: string, given: unknown): object => ({ rules: [{ [`${CORE}:rule:${name}`]: given }] });

test("the suggested name is the nearest name that a part can have", () => {
  const names = { my_pair: "my-pair", MyPair: "my-pair", readXMLFile: "read-xml-file", "Order Line": "order-line", "2fast": "fast", "item-2": "item2", "-a__b9-": "a-b9", "a-": "a" };
  for (const [given, name] of Object.entries(names)) assert.equal(nameFor(given), name, given);
  for (const none of ["", "_", "42", "Object", "None", "Constructor", "A".repeat(64)]) assert.equal(nameFor(none), undefined, none);
});

test("names are listed with and before the last one", () => {
  assert.deepEqual([listed([]), listed(["a"]), listed(["a", "b"]), listed(["a", "b", "c"])], ["", "a", "a and b", "a, b and c"]);
});

test("a wrong name is told in words, with the name to use", () => {
  assert.deepEqual(told({ my_pair: { type: "string" } }), [`/definitions/my_pair | Key "my_pair": ${NAME}, such as my-pair | Use my-pair`]);
  assert.deepEqual(told({ _: { type: "string" } }), [`/definitions/_ | Key "_": ${NAME}, such as order-line | Write lowercase words joined by hyphens, such as order-line`]);
  assert.deepEqual(told({ a: { type: "object", properties: { b: "string" }, identifier: "firstName" } }), [`/definitions/a/identifier | ${NAME}, such as first-name | Use first-name`]);
});

test("a property with the form of a JSON key is told how to read that key", () => {
  assert.deepEqual(told({ a: { type: "object", properties: { firstName: "string" } } }), [
    `/definitions/a/properties/firstName | Key "firstName": ${NAME}, such as first-name | Use first-name; when firstName is a key in JSON, change it to first-name where your code reads the JSON`,
  ]);
});

test("a definition that narrows another is told which field it cannot have, and why", () => {
  const base = { type: "object", properties: { a: "string" } };
  const why = (urn: string): string => `because it narrows ${urn} and keeps the structure of that definition`;
  assert.deepEqual(told({ base, n: { type: `${OWN}:base`, properties: { c: "string" }, identifier: "c" } }), [
    `/definitions/n | Must not have properties and identifier, ${why(`${OWN}:base`)} | Remove properties and identifier, or make a new definition with the type object`,
  ]);
  assert.deepEqual(told({ n: { type: { [`${CORE}:definition:list-of`]: { t: "string" } }, items: "string" } }), [
    `/definitions/n | Must not have items, ${why(`${CORE}:definition:list-of`)} | Remove items, or make a new definition with the type array`,
  ]);
  assert.deepEqual(told({ base, n: { type: `${OWN}:base`, keys: "string", values: "string", variants: { a: "string", b: "string" } } }), [
    `/definitions/n | Must not have keys and values, ${why(`${OWN}:base`)} | Remove keys and values, or make a new definition with the type map`,
    `/definitions/n | Must not have variants, ${why(`${OWN}:base`)} | Remove variants, or make a new definition with the type union`,
  ]);
});

test("a definition with the fields of another kind is told to take that kind", () => {
  assert.deepEqual(told({ n: { type: "decimal", properties: { c: "string" } } }), [
    "/definitions/n | Must have the type object, because it has properties | Write type: object in place of type: decimal",
  ]);
});

test("an object with properties none and a union with variants none are told what the place takes", () => {
  assert.deepEqual(told({ a: { type: "object", properties: "none" } }), [
    `/definitions/a/properties | Must be a map from the name of each property to its type | Write each property as the example does, or use ${CORE}:definition:map-of for a value whose keys are not known`,
  ]);
  assert.deepEqual(told({ a: { type: "union", variants: "none" } }), ["/definitions/a/variants | Must be a map from the name of each variant to an object definition | Write it in the form of the example"]);
  assert.deepEqual(told({ a: { type: "object", properties: "all" } }), [`/definitions/a/properties | Must be a map from the name of each property to its type | Write each property as the example does, or use ${CORE}:definition:map-of for a value whose keys are not known`]);
});

test("a rule argument that is missing, unknown or of another type is named", () => {
  const at = (name: string): string => `/definitions/n/rules/0/${CORE}:rule:${name}`;
  assert.deepEqual(told({ n: { type: "decimal", ...rule("at-least-bound", { bound: 1, limit: 2 }) } }), [`${at("at-least-bound")}/limit | Must not give limit, because the rule takes only bound | Remove limit`]);
  assert.deepEqual(told({ n: { type: "string", ...rule("at-least-characters", "none") } }), [`${at("at-least-characters")} | Must give count, which the rule needs | Add count with a value`]);
  assert.deepEqual(told({ n: { type: "array", items: "string", ...rule("distinct-items", { count: 1 }) } }), [`${at("distinct-items")}/count | Must not give count, because the rule takes no parameters | Write none in place of the arguments, as the example does`]);
  assert.deepEqual(told({ n: { type: "decimal", ...rule("at-least-bound", { bound: "high" }) } }), [`${at("at-least-bound")}/bound | Must be a decimal for the parameter bound | Write a number for bound`]);
  assert.deepEqual(told({ n: { type: "string", ...rule("one-of-choices", { choices: ["a", 2] }) } }), [`${at("one-of-choices")}/choices/1 | Must be a string for the parameter choices | Write "2", with quotes`]);
  assert.deepEqual(told({ n: { type: "string", ...rule("one-of-choices", { choices: "a" }) } }).slice(0, 1), [`${at("one-of-choices")}/choices | Must be a list for the parameter choices | Write choices as a list, with a dash before each item`]);
});

test("a type argument that is missing or unknown is named", () => {
  const list = `${CORE}:definition:list-of`;
  const use = (type: unknown): string[] => told({ u: { type: "object", properties: { x: type }, ...rule("required-properties", { properties: ["x"] }) } });
  const at = "/definitions/u/properties/x";
  assert.deepEqual(use(list), [`${at} | Must give a type for t, because ${list} takes t | Give a type for t`]);
  assert.deepEqual(use({ [list]: { u: "string" } }), [`${at}/${list} | Must give a type for t and not give u, because ${list} takes only t | Rename u to t`]);
  assert.deepEqual(use({ [list]: { t: "string", u: "string" } }), [`${at}/${list} | Must not give u, because ${list} takes only t | Remove u`]);
  assert.deepEqual(use({ decimal: { t: "string" } }), [`${at}/decimal | Must not give t, because decimal takes no type parameters | Write only decimal, with no type arguments`]);
});
