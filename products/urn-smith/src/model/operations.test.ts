import assert from "node:assert/strict";
import { test } from "node:test";
import { buildModels } from "./normalize.ts";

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
`,
};

const built = buildModels([ORDERS]);
const model = built.models?.["orders.contract.yaml"];
const DECIMAL = { kind: "decimal" };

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

test("a rule use keeps its arguments", () => {
  assert.deepEqual(model?.definitions["total-amount"]?.rules, [{ rule: `${OWN}:rule:above-floor`, arguments: { floor: { decimal: "0.5" } } }]);
});

test("an operation keeps its outputs in order, each with its rules and its guard", () => {
  const classify = model?.operations["classify"];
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
