import assert from "node:assert/strict";
import { test } from "node:test";
import { buildModels, coreModel } from "./normalize.ts";

const CORE = "urn:urn-smith:core";
const OWN = "urn:acme:orders";

const ORDERS = {
  name: "orders.contract.yaml",
  text: `contract:
  namespace: acme
  domain: orders
  version: 1.0.0
  description: The orders of the test
  intent: Gives the test operations to model
uses:
  ${CORE}: 0.1.0
definitions:
  line:
    description: One line
    intent: Holds a price
    type: object
    type-parameters: none
    properties:
      price: decimal
      note: string
    rules:
      - ${CORE}:rule:required-properties:
          properties:
            - price
  order:
    description: One order
    intent: Holds lines and a discount
    type: object
    type-parameters: none
    properties:
      lines:
        ${CORE}:definition:list-of:
          t: ${OWN}:definition:line
      discount: decimal
    rules:
      - ${CORE}:rule:required-properties:
          properties:
            - lines
  floor-input:
    description: A value and its floor
    intent: Types the input of the floor check
    type: object
    type-parameters: none
    properties:
      value: decimal
      floor: decimal
    rules:
      - ${CORE}:rule:required-properties:
          properties:
            - value
            - floor
  total-amount:
    description: A total
    intent: Keeps a total above its floor
    type: decimal
    type-parameters: none
    rules:
      - ${OWN}:rule:above-floor:
          floor: 0.5
rules:
  above-floor:
    description: The value is the floor or more
    intent: Keeps totals above a floor
    applies-to:
      - decimal
    check: ${OWN}:operation:above-floor-check
    failure-message: Must be at least {floor}
    fix: Use {floor} or more
    severity: warning
operations:
  above-floor-check:
    description: True when the value is the floor or more
    intent: Checks the rule above-floor
    type-parameters: none
    input: ${OWN}:definition:floor-input
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:at-least:
        left:
          path: input.value
        right:
          path: input.floor
  total:
    description: The total of the lines, less the discount when there is one
    intent: Prices an order
    type-parameters: none
    input: ${OWN}:definition:order
    outputs:
      - result:
          value: decimal
          rules: none
          when: always
    rules: none
    body:
      let:
        name: subtotal
        value:
          ${CORE}:operation:reduce:
            list:
              path: input.lines
            start:
              decimal: 0
            step:
              each:
                total: running
                item: line
              gives:
                ${CORE}:operation:add:
                  left:
                    path: running
                  right:
                    path: line.price
        in:
          ${CORE}:operation:if:
            condition:
              ${CORE}:operation:has:
                value:
                  path: input.discount
            then:
              ${CORE}:operation:subtract:
                left:
                  path: subtotal
                right:
                  path: input.discount
            else:
              path: subtotal
  first-line:
    description: A line priced at the value
    intent: Builds a line
    type-parameters: none
    input: ${OWN}:definition:floor-input
    outputs:
      - result:
          value: ${OWN}:definition:line
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:make:
        definition: ${OWN}:definition:line
        properties:
          price:
            path: input.value
  classify:
    description: Sorts an order by its discount
    intent: Gives an operation with guarded outputs
    type-parameters: none
    input: ${OWN}:definition:order
    outputs:
      - discounted:
          value: ${OWN}:definition:total-amount
          rules: none
          when: ${OWN}:operation:has-discount
      - full:
          value: none
          rules: none
          when: otherwise
    rules: none
    body: none
  has-discount:
    description: True when the order has a discount
    intent: Gives classify its condition
    type-parameters: none
    input: ${OWN}:definition:order
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
    body: none
`,
};

const built = buildModels([ORDERS]);
const model = built.models?.["orders.contract.yaml"];
const DECIMAL = { kind: "decimal" };
const LINE = { ref: `${OWN}:definition:line`, arguments: {} };

test("a rule keeps its check, its places and its severity, with its parameters and its messages split into parts", () => {
  assert.deepEqual(model?.rules["above-floor"], {
    urn: `${OWN}:rule:above-floor`,
    description: "The value is the floor or more",
    intent: "Keeps totals above a floor",
    appliesTo: ["decimal"],
    check: `${OWN}:operation:above-floor-check`,
    parameters: { floor: { type: DECIMAL, required: true } },
    failureMessage: ["Must be at least ", { parameter: "floor" }],
    fix: ["Use ", { parameter: "floor" }, " or more"],
    severity: "warning",
    deprecated: false,
  });
});

test("a body is a tree whose every node has its type, and a generic call keeps the type arguments the check inferred", () => {
  assert.deepEqual(model?.operations["above-floor-check"]?.body, {
    call: `${CORE}:operation:at-least`,
    with: {
      left: { path: ["input", "value"], type: DECIMAL },
      right: { path: ["input", "floor"], type: DECIMAL },
    },
    typeArguments: { t: DECIMAL },
    type: { kind: "boolean" },
  });
});

test("a let, a function and a call keep their names and types", () => {
  const body = model?.operations["total"]?.body;
  if (body === undefined || body === "none" || !("let" in body)) throw new Error("total has no let");
  assert.equal(body.let, "subtotal");
  assert.deepEqual(body.type, DECIMAL);
  const reduce = body.value;
  if (!("call" in reduce)) throw new Error("the let does not call reduce");
  assert.deepEqual(reduce.with["list"], { path: ["input", "lines"], type: { list: LINE } });
  assert.deepEqual(reduce.with["start"], { literal: { decimal: "0" }, type: DECIMAL });
  assert.deepEqual(reduce.with["step"], {
    each: { total: "running", item: "line" },
    gives: {
      call: `${CORE}:operation:add`,
      with: { left: { path: ["running"], type: DECIMAL }, right: { path: ["line", "price"], type: DECIMAL } },
      type: DECIMAL,
    },
    type: { function: { takes: { total: DECIMAL, item: LINE }, gives: DECIMAL } },
  });
  const branch = body.in;
  if (!("call" in branch)) throw new Error("the let does not call if");
  assert.deepEqual(branch.with["condition"], {
    call: `${CORE}:operation:has`,
    with: { value: { path: ["input", "discount"], type: DECIMAL } },
    type: { kind: "boolean" },
  });
});

test("a make keeps the definition it builds and each property it gives", () => {
  assert.deepEqual(model?.operations["first-line"]?.body, {
    make: LINE,
    properties: { price: { path: ["input", "value"], type: DECIMAL } },
    type: LINE,
  });
});

test("a rule use keeps its arguments", () => {
  assert.deepEqual(model?.definitions["total-amount"]?.rules, [{ rule: `${OWN}:rule:above-floor`, arguments: { floor: { decimal: "0.5" } } }]);
});

test("an operation keeps its outputs in order, each with its rules and its guard", () => {
  const classify = model?.operations["classify"];
  assert.equal(classify?.body, "none");
  assert.deepEqual(classify?.input, { ref: `${OWN}:definition:order`, arguments: {} });
  assert.deepEqual(classify?.outputs, [
    {
      name: "discounted",
      value: { ref: `${OWN}:definition:total-amount`, arguments: {} },
      rules: [],
      when: { operation: `${OWN}:operation:has-discount` },
    },
    { name: "full", rules: [], when: "otherwise" },
  ]);
});

test("a value written as none is an empty list when its definition is a list", () => {
  const filter = coreModel().operations["filter"]?.body;
  if (filter === undefined || filter === "none" || !("call" in filter)) throw new Error("filter has no call");
  const start = filter.with["start"];
  assert.deepEqual(start !== undefined && "value" in start ? start.value : undefined, { list: [] });
});
