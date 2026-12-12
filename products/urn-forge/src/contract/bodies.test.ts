import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-forge:contract-language:rule";
const OWN = "urn:acme:billing:definition";
const C = (name: string): string => `urn:urn-forge:core:operation:${name}`;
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
  "      - urn:urn-forge:core:rule:required:",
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
    "  urn:urn-forge:core: 0.1.0",
    "definitions:",
    ...object("order", { total: "decimal", note: "string", lines: { "urn:urn-forge:core:definition:list-of": { t: "decimal" } }, shape: `${OWN}:shape` }, ["total", "lines", "shape"]),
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

const problems = (body: unknown, value?: string, outputs?: Output[]): string[] =>
  checkContractFile("billing.contract.yaml", contract(operation(body, value, outputs))).map((problem) => `${problem.path} ${problem.rule}`);

const AT = "/operations/total/body";
const path = (text: string): unknown => ({ path: text });
const decimal = (value: number): unknown => ({ decimal: value });
const has = (text: string): unknown => ({ [C("has")]: { value: path(text) } });
const isCircle = { [C("equals")]: { left: { [C("variant")]: { value: path("input.shape") } }, right: { string: "circle" } } };

test("a body of calls, paths, literals, lets and functions passes the check", () => {
  assert.deepEqual(problems({ [C("add")]: { left: path("input.total"), right: decimal(1) } }), []);
  assert.deepEqual(problems({ let: { name: "doubled", value: { [C("multiply")]: { left: path("input.total"), right: decimal(2) } }, in: path("doubled") } }), []);
  assert.deepEqual(problems({ [C("sum")]: { list: path("input.lines"), of: { each: { item: "line" }, gives: path("line") } } }), []);
  assert.deepEqual(problems({ [C("size")]: { list: { value: { definition: { "urn:urn-forge:core:definition:list-of": { t: "decimal" } }, is: [1, 2] } } } }), []);
  assert.deepEqual(problems({ [C("make")]: { definition: `${OWN}:circle`, properties: { radius: path("input.total") } } }, `${OWN}:circle`), []);
  assert.deepEqual(problems({ [C("if")]: { condition: { boolean: true }, then: decimal(1), else: { [C("fail")]: { because: { string: "never" } } } } }), []);
});

test("each node of a body is a call, a path, a literal, a let or a function", () => {
  assert.deepEqual(problems({ path: "input.total", decimal: 1 }), [`${AT} ${RULE}:one-entry`]);
  assert.deepEqual(problems({ add: { left: path("input.total"), right: decimal(1) } }), [`${AT} ${RULE}:body-form`]);
  assert.deepEqual(problems({ decimal: "one" }), [`${AT} ${RULE}:body-form`]);
  assert.deepEqual(problems({ each: { item: "line" }, gives: path("line") }), [`${AT} ${RULE}:one-entry`]);
  assert.deepEqual(problems({ [C("add")]: { left: { each: { item: "line" }, gives: path("line") }, right: decimal(1) } }), [`${AT}/${C("add")}/left ${RULE}:body-form`]);
  assert.deepEqual(problems({ let: { name: "x", value: decimal(1) } }), [`${AT} ${RULE}:body-form`]);
});

test("each call names an operation that exists", () => {
  assert.deepEqual(problems({ [C("plus")]: { left: decimal(1), right: decimal(2) } }), [`${AT}/${C("plus")} ${RULE}:known-part`]);
  assert.deepEqual(problems({ "urn:urn-forge:core:definition:pair": { left: decimal(1), right: decimal(2) } }), [`${AT}/urn:urn-forge:core:definition:pair ${RULE}:right-sort`]);
});

test("a call gives each required property of the input, and no name that the input does not have", () => {
  assert.deepEqual(problems({ [C("add")]: { left: decimal(1), right: decimal(2), extra: decimal(3) } }), [`${AT}/${C("add")}/extra ${RULE}:call-arguments`]);
  assert.deepEqual(problems({ [C("add")]: { left: decimal(1) } }), [`${AT}/${C("add")} ${RULE}:call-arguments`]);
  assert.deepEqual(problems({ [C("sum")]: { list: path("input.lines"), of: { each: { thing: "line" }, gives: decimal(1) } } }), [`${AT}/${C("sum")}/of/each ${RULE}:call-arguments`]);
  assert.deepEqual(problems({ [C("make")]: { definition: `${OWN}:circle`, properties: { size: decimal(1) } } }, `${OWN}:circle`), [
    `${AT}/${C("make")}/properties/size ${RULE}:call-arguments`,
    `${AT}/${C("make")}/properties ${RULE}:call-arguments`,
  ]);
});

test("each path starts at input or at a name that a let or a function binds, and each bound name is new", () => {
  assert.deepEqual(problems(path("order.total")), [`${AT} ${RULE}:bound-name`]);
  assert.deepEqual(problems({ let: { name: "input", value: decimal(1), in: decimal(2) } }), [`${AT}/let/name ${RULE}:bound-name`]);
  assert.deepEqual(problems({ [C("sum")]: { list: path("input.lines"), of: { each: { item: "input" }, gives: decimal(1) } } }), [`${AT}/${C("sum")}/of/each/item ${RULE}:bound-name`]);
});

test("each name of a path after its root is a property of the value that it reads", () => {
  assert.deepEqual(problems(path("input.totl")), [`${AT} ${RULE}:known-property`]);
  assert.deepEqual(problems(path("input.total.amount")), [`${AT} ${RULE}:known-property`]);
});

test("each value has the type that its place needs", () => {
  assert.deepEqual(problems({ [C("add")]: { left: path("input.total"), right: { string: "1" } } }), [`${AT}/${C("add")}/right ${RULE}:type-match`]);
  assert.deepEqual(problems({ string: "one" }), [`${AT} ${RULE}:type-match`]);
  assert.deepEqual(problems({ [C("less-than")]: { left: { boolean: true }, right: { boolean: false } } }, "boolean"), [`${AT}/${C("less-than")}/left ${RULE}:type-match`, `${AT}/${C("less-than")}/right ${RULE}:type-match`]);
  assert.deepEqual(problems({ [C("size")]: { list: { value: { definition: { "urn:urn-forge:core:definition:list-of": { t: "decimal" } }, is: ["one"] } } } }), [`${AT}/${C("size")}/list/value/is/0 ${RULE}:type-match`]);
  const guards = (when: unknown): Output[] => [
    { name: "refused", value: "none", when },
    { name: "paid", value: "decimal", when: "otherwise" },
  ];
  assert.deepEqual(problems("none", undefined, guards({ [C("less-than")]: { left: path("input.total"), right: decimal(0) } })), []);
  assert.deepEqual(problems("none", undefined, guards(decimal(1))), [`/operations/total/outputs/0/refused/when ${RULE}:type-match`]);
});

test("two values whose types are still open can meet in one call", () => {
  const fail = { [C("fail")]: { because: { string: "never" } } };
  assert.deepEqual(problems({ [C("equals")]: { left: fail, right: fail } }, "boolean"), []);
});

test("a read of an optional property needs a has guard on the left", () => {
  const length = { [C("length")]: { text: path("input.note") } };
  assert.deepEqual(problems(length), [`${AT}/${C("length")}/text ${RULE}:guarded-read`]);
  assert.deepEqual(problems({ [C("if")]: { condition: has("input.note"), then: length, else: decimal(0) } }), []);
  assert.deepEqual(problems({ [C("and")]: { left: has("input.note"), right: { [C("equals")]: { left: path("input.note"), right: { string: "rush" } } } } }, "boolean"), []);
  assert.deepEqual(problems({ [C("if")]: { condition: has("input.note"), then: decimal(0), else: length } }), [`${AT}/${C("if")}/else/${C("length")}/text ${RULE}:guarded-read`]);
  assert.deepEqual(problems(has("input.total"), "boolean"), [`${AT}/${C("has")}/value ${RULE}:call-arguments`]);
});

test("a read of a property of one variant needs a variant guard on the left", () => {
  assert.deepEqual(problems(path("input.shape.radius")), [`${AT} ${RULE}:guarded-read`]);
  assert.deepEqual(problems({ [C("if")]: { condition: isCircle, then: path("input.shape.radius"), else: decimal(0) } }), []);
  assert.deepEqual(problems({ [C("if")]: { condition: isCircle, then: path("input.shape.side"), else: decimal(0) } }), [`${AT}/${C("if")}/then ${RULE}:known-property`]);
});

test("a path to a union value after its variant guard has the type of that variant", () => {
  const fail = { [C("fail")]: { because: { string: "never" } } };
  assert.deepEqual(problems({ [C("if")]: { condition: isCircle, then: path("input.shape"), else: fail } }, `${OWN}:circle`), []);
  assert.deepEqual(problems({ [C("if")]: { condition: isCircle, then: fail, else: path("input.shape") } }, `${OWN}:circle`), [`${AT} ${RULE}:type-match`]);
  assert.deepEqual(problems(path("input.shape"), `${OWN}:circle`), [`${AT} ${RULE}:type-match`]);
});
