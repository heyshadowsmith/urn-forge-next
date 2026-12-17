import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-smith:contract-checking:rule";
const OWN = "urn:acme:billing:definition";
const C = (name: string): string => `urn:urn-smith:core:operation:${name}`;
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const object = (name: string, properties: Record<string, unknown>, required: string[]): string[] => [
  `  ${name}:`,
  `    description: The ${name} of the test`,
  "    intent: Gives the bodies a value to read",
  "    type: object",
  "    type-parameters: none",
  "    properties:",
  ...block(properties, 6),
  "    rules:",
  "      - urn:urn-smith:core:rule:required:",
  "          properties:",
  ...required.map((property) => `            - ${property}`),
];

interface Output {
  name: string;
  value: string;
  when: unknown;
}

const operation = (body: unknown, value = "decimal", outputs: Output[] = [{ name: "result", value, when: "always" }]): string[] => [
  "  total:",
  "    description: An operation of the test",
  "    intent: Gives the test a body to check",
  "    type-parameters: none",
  `    input: ${OWN}:order`,
  "    outputs:",
  ...outputs.flatMap((output) => [`      - ${output.name}:`, `          value: ${output.value}`, "          rules: none", ...(typeof output.when === "string" ? [`          when: ${output.when}`] : ["          when:", ...block(output.when, 12)])]),
  "    rules: none",
  ...(body === "none" ? ["    body: none"] : ["    body:", ...block(body, 6)]),
];

const contract = (operations: string[]): string =>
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
    "definitions:",
    ...object("order", { total: "decimal", note: "string", lines: { "urn:urn-smith:core:definition:list-of": { t: "decimal" } }, shape: `${OWN}:shape` }, ["total", "lines", "shape"]),
    "  shape:",
    "    description: The shape of the test",
    "    intent: Gives the bodies a union to read",
    "    type: union",
    "    type-parameters: none",
    "    variants:",
    `      circle: ${OWN}:circle`,
    `      square: ${OWN}:square`,
    "    tag: kind",
    "    rules: none",
    ...object("circle", { radius: "decimal" }, ["radius"]),
    ...object("square", { side: "decimal" }, ["side"]),
    "rules: none",
    "operations:",
    ...operations,
    "",
  ].join("\n");

const found = (body: unknown, value?: string): string[] =>
  checkContractFile("billing.contract.yaml", contract(operation(body, value))).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const AT = "/operations/total/body";
const path = (text: string): unknown => ({ path: text });
const decimal = (value: number): unknown => ({ decimal: value });

test("a node of no body form is refused at its path, with the message of body-form", () => {
  assert.deepEqual(found({ add: { left: path("input.total"), right: decimal(1) } }), [`${AT} ${RULE}:body-form: Must be a call, a path, a literal, a let or a function, each a map of one entry`]);
});

test("a call to an operation that does not exist is refused at the call, with the message of known-part", () => {
  assert.deepEqual(found({ [C("plus")]: { left: decimal(1), right: decimal(2) } }), [`${AT}/${C("plus")} ${RULE}:known-part: Must name a kind, a type parameter of this part, or a part of this contract that exists`]);
});

test("a call to a definition is refused at the call, with the message of right-sort", () => {
  assert.deepEqual(found({ "urn:urn-smith:core:definition:pair": { left: decimal(1), right: decimal(2) } }), [`${AT}/urn:urn-smith:core:definition:pair ${RULE}:right-sort: Must name an operation`]);
});

test("a call with a name that its input does not have is refused at the name, with the message of call-arguments", () => {
  assert.deepEqual(found({ [C("add")]: { left: decimal(1), right: decimal(2), extra: decimal(3) } }), [`${AT}/${C("add")}/extra ${RULE}:call-arguments: Must give each required property of the input, and only properties of the input`]);
});

test("a path from a name that nothing binds is refused at the path, with the message of bound-name", () => {
  assert.deepEqual(found(path("order.total")), [`${AT} ${RULE}:bound-name: Must start at input or at a name that an enclosing let or function binds, and bind only new names`]);
});

test("a path to a property that the value does not have is refused at the path, with the message of known-property", () => {
  assert.deepEqual(found(path("input.totl")), [`${AT} ${RULE}:known-property: Must name a property of the value that the path reads`]);
});

test("a value of the wrong type is refused at its place, with the message of type-match", () => {
  assert.deepEqual(found({ [C("add")]: { left: path("input.total"), right: { string: "1" } } }), [`${AT}/${C("add")}/right ${RULE}:type-match: Must have the type that this place needs`]);
});

test("a read of an optional property with no guard is refused at the read, with the message of guarded-read", () => {
  assert.deepEqual(found({ [C("length")]: { text: path("input.note") } }), [`${AT}/${C("length")}/text ${RULE}:guarded-read: Must read an optional property only after a has guard, and a variant only after a variant guard`]);
});

test("a path to a name that only a built-in object property has is refused at the path, with the message of known-property", () => {
  for (const name of ["constructor", "toString"]) assert.deepEqual(found(path(`input.${name}`)), [`${AT} ${RULE}:known-property: Must name a property of the value that the path reads`]);
});

const KEY = "urn:urn-smith:core:rule:type: Must not use the key constructor, prototype or __proto__";

test("a call with an argument named constructor is refused at the name, as a key that no map may use", () => {
  assert.deepEqual(found({ [C("add")]: { left: decimal(1), right: decimal(2), constructor: decimal(3) } }), [`${AT}/${C("add")}/constructor ${KEY}`]);
});

test("a literal with a key named constructor is refused at the key, as a key that no map may use", () => {
  assert.deepEqual(found({ value: { definition: `${OWN}:circle`, is: { radius: decimal(1), constructor: decimal(2) } } }), [`${AT}/value/is/constructor ${KEY}`]);
});
