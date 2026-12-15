import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import type { DomainModel } from "../../model/model.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { evaluateOperation } from "../../generate/evaluate.ts";
import { lintErrors, typeErrors } from "../../gate.ts";
import { emitContract, stubText } from "./emit.ts";
import { writeSet } from "./fixtures.ts";

const CORE = "urn:urn-forge:core";
const OWN = "urn:acme:orders";

const ORDERS = {
  name: "orders.contract.yaml",
  text: `contract:
  namespace: acme
  domain: orders
  version: 1.0.0
  description: The orders of the test
  intent: Gives the test operations to model
  compatibility:
    callers: refuse-unknown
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
      - ${CORE}:rule:required:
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
      - ${CORE}:rule:required:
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
      - ${CORE}:rule:required:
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
  cents:
    description: An amount that is not negative
    intent: Keeps refunds from going below 0
    type: decimal
    type-parameters: none
    rules:
      - ${CORE}:rule:minimum:
          bound: 0
  payment:
    description: An amount paid and the amount owed
    intent: Holds a payment
    type: object
    type-parameters: none
    properties:
      amount: decimal
      owed: decimal
    rules:
      - ${CORE}:rule:required:
          properties:
            - amount
            - owed
  receipt:
    description: What a payment settled
    intent: Holds a receipt
    type: object
    type-parameters: none
    properties:
      amount: decimal
    rules:
      - ${CORE}:rule:required:
          properties:
            - amount
  covers-input:
    description: A payment to check
    intent: Types the input of the covers check
    type: object
    type-parameters: none
    properties:
      input: ${OWN}:definition:payment
    rules:
      - ${CORE}:rule:required:
          properties:
            - input
  grown-input:
    description: An order and its total
    intent: Types the input of the grown check
    type: object
    type-parameters: none
    properties:
      input: ${OWN}:definition:order
      output: decimal
    rules:
      - ${CORE}:rule:required:
          properties:
            - input
            - output
  circle:
    description: A circle
    intent: Holds a radius
    type: object
    type-parameters: none
    properties:
      radius: decimal
    rules:
      - ${CORE}:rule:required:
          properties:
            - radius
  square:
    description: A square
    intent: Holds a side
    type: object
    type-parameters: none
    properties:
      side: decimal
    rules:
      - ${CORE}:rule:required:
          properties:
            - side
  shape:
    description: A circle or a square
    intent: Gives the test a tagged union
    type: union
    type-parameters: none
    variants:
      circle: ${OWN}:definition:circle
      square: ${OWN}:definition:square
    tag: kind
    rules: none
  figure:
    description: A figure with a shape
    intent: Holds a shape
    type: object
    type-parameters: none
    properties:
      shape: ${OWN}:definition:shape
    rules:
      - ${CORE}:rule:required:
          properties:
            - shape
  node:
    description: A node whose kids are named
    intent: Gives the test a tree with a map of children
    type: object
    type-parameters: none
    properties:
      name: string
      kids:
        ${CORE}:definition:map-of:
          t: ${OWN}:definition:node
    rules:
      - ${CORE}:rule:required:
          properties:
            - name
rules:
  covers:
    description: The payment covers what is owed
    intent: Refuses a short payment
    applies-to:
      - operation
    check: ${OWN}:operation:covers-check
    failure-message: Must cover what is owed
    fix: Pay what is owed
    severity: error
  grown:
    description: The total is not negative
    intent: Refuses a negative total
    applies-to:
      - output
    check: ${OWN}:operation:grown-check
    failure-message: Must not be negative
    fix: Lower the discount
    severity: error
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
  covers-check:
    description: True when the amount is what is owed or more
    intent: Checks the rule covers
    type-parameters: none
    input: ${OWN}:definition:covers-input
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:at-least:
        left:
          path: input.input.amount
        right:
          path: input.input.owed
  grown-check:
    description: True when the total is 0 or more
    intent: Checks the rule grown
    type-parameters: none
    input: ${OWN}:definition:grown-input
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:at-least:
        left:
          path: input.output
        right:
          decimal: 0
  nodes:
    description: The node and every node under it
    intent: Gives a body that calls descendants
    type-parameters: none
    input: ${OWN}:definition:node
    outputs:
      - result:
          value:
            ${CORE}:definition:list-of:
              t: ${OWN}:definition:node
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:descendants:
        root:
          path: input
        children:
          value:
            definition:
              ${CORE}:definition:list-of:
                t: string
            is:
              - kids
  flat-nodes:
    description: The node and its kids, with each map of kids as one value
    intent: Gives a body that calls descendants and names its maps itself
    type-parameters: none
    input: ${OWN}:definition:node
    outputs:
      - result:
          value:
            ${CORE}:definition:list-of:
              t: ${OWN}:definition:node
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:descendants:
        root:
          path: input
        children:
          value:
            definition:
              ${CORE}:definition:list-of:
                t: string
            is:
              - kids
        maps:
          value:
            definition:
              ${CORE}:definition:list-of:
                t: string
            is: none
  settle:
    description: Settles a payment that covers what is owed
    intent: Gives a body-none operation with a rule
    type-parameters: none
    input: ${OWN}:definition:payment
    outputs:
      - result:
          value: ${OWN}:definition:receipt
          rules: none
          when: always
    rules:
      - ${OWN}:rule:covers: none
    body: none
  refund:
    description: The value less the floor
    intent: Gives a body whose result narrows its type
    type-parameters: none
    input: ${OWN}:definition:floor-input
    outputs:
      - result:
          value: ${OWN}:definition:cents
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:subtract:
        left:
          path: input.value
        right:
          path: input.floor
  size:
    description: The radius of a circle or the side of a square
    intent: Gives a body with a variant guard
    type-parameters: none
    input: ${OWN}:definition:figure
    outputs:
      - result:
          value: decimal
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:if:
        condition:
          ${CORE}:operation:equals:
            left:
              ${CORE}:operation:variant:
                value:
                  path: input.shape
            right:
              string: circle
        then:
          path: input.shape.radius
        else:
          ${CORE}:operation:if:
            condition:
              ${CORE}:operation:equals:
                left:
                  ${CORE}:operation:variant:
                    value:
                      path: input.shape
                right:
                  string: square
            then:
              path: input.shape.side
            else:
              decimal: 0
  only-circle:
    description: The circle of a figure. A figure of another shape fails
    intent: Gives a body that fails in the place of a value of a definition
    type-parameters: none
    input: ${OWN}:definition:figure
    outputs:
      - result:
          value: ${OWN}:definition:circle
          rules: none
          when: always
    rules: none
    body:
      ${CORE}:operation:if:
        condition:
          ${CORE}:operation:equals:
            left:
              ${CORE}:operation:variant:
                value:
                  path: input.shape
            right:
              string: circle
        then:
          path: input.shape
        else:
          ${CORE}:operation:fail:
            because:
              string: The figure is not a circle
  circle-of:
    description: The circle of a figure, or a circle of radius 0 for a figure of another shape
    intent: Gives a body that uses a guarded union value as its variant
    type-parameters: none
    input: ${OWN}:definition:figure
    outputs:
      - result:
          value: ${OWN}:definition:circle
          rules: none
          when: always
    rules: none
    body:
      let:
        name: shape
        value:
          path: input.shape
        in:
          ${CORE}:operation:if:
            condition:
              ${CORE}:operation:equals:
                left:
                  ${CORE}:operation:variant:
                    value:
                      path: shape
                right:
                  string: circle
            then:
              path: shape
            else:
              ${CORE}:operation:make:
                definition: ${OWN}:definition:circle
                properties:
                  radius:
                    decimal: 0
  total:
    description: The total of the lines, less the discount when there is one
    intent: Prices an order
    type-parameters: none
    input: ${OWN}:definition:order
    outputs:
      - result:
          value: decimal
          rules:
            - ${OWN}:rule:grown: none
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
          when:
            ${CORE}:operation:has:
              value:
                path: input.discount
      - full:
          value: none
          rules: none
          when: otherwise
    rules: none
    body: none
`,
};


const orders = buildModels([ORDERS]).models?.["orders.contract.yaml"] as DomainModel;
const SET = [coreModel(), orders];

const HAND = `import type { OrdersCore } from "./orders.gen.ts";
import { Decimal } from "./runtime.ts";

export const core: OrdersCore = {
  classify: { discounted: (input) => input.discount as never },
  settle: (input) => ({ amount: input.amount }) as never,
};
`;

type Module = Record<string, (input: unknown) => unknown>;

type Runtime = typeof import("./runtime.ts");

const loaded = async (): Promise<{ directory: string; module: Module; rt: Runtime }> => {
  const directory = writeSet(SET, { orders: HAND });
  return { directory, module: (await import(join(directory, "orders.gen.ts"))) as Module, rt: (await import(join(directory, "runtime.ts"))) as Runtime };
};

const text = emitContract(orders, SET);

test("an operation with a body compiles to a function, with each let as a const line", () => {
  assert.ok(
    text.includes(
      [
        "export function total(input: OrderFields): rt.Decimal {",
        "  const subtotal = core.reduce<Line, rt.Decimal>({ list: input.lines, start: rt.Decimal.of(\"0\"), step: ({ total: running, item: line }) => core.add({ left: running, right: line.price }) });",
      ].join("\n"),
    ),
    text,
  );
});

test("a generic call names the type arguments that the check inferred", () => {
  assert.ok(text.includes("core.atLeast<rt.Decimal>({ left: input.value, right: input.floor })"), text);
  assert.ok(text.includes("core.add({ left: running, right: line.price })"), text);
});

test("if compiles to a choice, has and variant to runtime reads, and a guarded path to a cast read", () => {
  assert.ok(text.includes('rt.has(input, ["discount"]) ?'));
  assert.ok(text.includes('rt.variantOf(input.shape, "kind")'));
  assert.ok(text.includes('(rt.read(input, ["shape", "radius"]) as rt.Decimal)'));
  assert.ok(text.includes("(shape as Circle)"), text);
  assert.ok(text.includes('core.fail<Circle>({ because: "The figure is not a circle" })'), text);
});

test("and and or compile to && and ||, so the right side runs only when the left side does not decide", () => {
  const core = emitContract(coreModel(), [coreModel()]);
  assert.match(core, /export function startsWith\(input: PartInputFields\): boolean \{\n {2}return \([^\n]* && [^\n]*;\n\}/);
  assert.match(core, /export function contains\(input: PartInputFields\): boolean \{\n {2}return \([^\n]* \|\| [^\n]*;\n\}/);
});

test("a body-none operation delegates to the hand code, which implements the interface", () => {
  assert.ok(text.includes("export interface OrdersCore {"));
  assert.ok(text.includes('import { core as hand } from "./orders.core.ts";'));
  assert.ok(text.includes("  settle(input: PaymentFields): Receipt;"));
  assert.ok(text.includes("export type ClassifyResult = { output: \"discounted\"; value: TotalAmount } | { output: \"full\" };"));
});

test("the gen files of a set with operations type-check and pass the lint", async () => {
  const directory = writeSet(SET, { orders: HAND });
  try {
    assert.deepEqual(typeErrors(directory), []);
    assert.deepEqual((await lintErrors(directory)).filter((error) => error.includes(".gen.ts")), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the stub of a hand file type-checks, and leaves out an operation with no output value", () => {
  const directory = writeSet(SET, { orders: stubText(orders) ?? "" });
  try {
    assert.deepEqual(typeErrors(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
  const classify = orders.operations["classify"] as DomainModel["operations"][string];
  const quiet = { ...classify, urn: classify.urn.replace("classify", "quiet"), outputs: classify.outputs.filter((output) => output.value === undefined) };
  assert.ok(!(stubText({ ...orders, operations: { ...orders.operations, quiet } }) ?? "").includes("quiet"));
});

test("compiled bodies compute their results", async () => {
  const { directory, module, rt } = await loaded();
  try {
    const order = (value: unknown) => rt.cast(module["OrderSchema"] as never, value, "test");
    const line = (price: number) => ({ price: rt.Decimal.of(String(price)) });
    assert.equal(String(module["total"]?.(order({ lines: [line(1), line(2.5)] }))), "3.5");
    assert.equal(String(module["total"]?.(order({ lines: [line(4)], discount: 1 }))), "3");
    const figure = (shape: unknown) => rt.cast(module["FigureSchema"] as never, { shape }, "test");
    assert.equal(String(module["size"]?.(figure({ kind: "circle", radius: 2 }))), "2");
    assert.equal(String(module["size"]?.(figure({ kind: "square", side: 3 }))), "3");
    assert.equal(String((module["circleOf"]?.(figure({ kind: "circle", radius: 2 })) as { radius: unknown }).radius), "2");
    assert.equal(String((module["circleOf"]?.(figure({ kind: "square", side: 3 })) as { radius: unknown }).radius), "0");
    assert.equal(String((module["onlyCircle"]?.(figure({ kind: "circle", radius: 2 })) as { radius: unknown }).radius), "2");
    assert.throws(() => module["onlyCircle"]?.(figure({ kind: "square", side: 3 })));
    const made = module["firstLine"]?.({ value: rt.Decimal.of("2"), floor: rt.Decimal.of("1") });
    assert.deepEqual(JSON.parse(JSON.stringify(made)), { price: "2" });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("a call to descendants passes which children are maps", async () => {
  assert.ok(text.includes('core.descendants<NodeFields>({ root: input, children: rt.cast(core.listOfSchema(rt.string()), ["kids"], "urn:acme:orders:operation:nodes"), maps: rt.cast(core.listOfSchema(rt.string()), ["kids"], "urn:acme:orders:operation:nodes") })'), text);
  const { directory, module, rt } = await loaded();
  try {
    const tree = rt.cast(module["NodeSchema"] as never, { name: "a", kids: { y: { name: "c" }, x: { name: "b", kids: {} } } }, "test");
    assert.deepEqual((module["nodes"]?.(tree) as { name: string }[]).map((node) => node.name), ["a", "b", "c"]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("a call to descendants that names its maps keeps them as the body gives them", () => {
  assert.ok(text.includes('core.descendants<NodeFields>({ root: input, children: rt.cast(core.listOfSchema(rt.string()), ["kids"], "urn:acme:orders:operation:flat-nodes"), maps: rt.cast(core.listOfSchema(rt.string()), [], "urn:acme:orders:operation:flat-nodes") })'), text);
});

test("the reference evaluator walks the maps that a body names, not those the type of the root gives", () => {
  const operation = orders.operations["flat-nodes"];
  assert.ok(operation !== undefined);
  const input = { map: { name: { string: "a" }, kids: { map: { x: { map: { name: { string: "b" } } } } } } };
  const evaluated = evaluateOperation(new Map(SET.map((model) => [model.contract.urn, model])), operation, input);
  assert.deepEqual(JSON.parse(JSON.stringify(evaluated)), { ok: false, rules: ["urn:urn-forge:core:issue:unknown-key", "urn:urn-forge:core:rule:required"], operation: "urn:acme:orders:operation:flat-nodes" });
});

test("a seam, an input rule and an output rule each throw a Failure with the rule issue", async () => {
  const { directory, module, rt } = await loaded();
  try {
    const failure = (run: () => unknown): string[] => {
      try {
        run();
      } catch (error) {
        if (error instanceof rt.Failure) return [error.operation, ...error.issues.map((issue) => issue.rule)];
        throw error;
      }
      return [];
    };
    const d = (value: string) => rt.Decimal.of(value);
    assert.equal(String(module["refund"]?.({ value: d("3"), floor: d("1") })), "2");
    assert.deepEqual(failure(() => module["refund"]?.({ value: d("1"), floor: d("3") })), ["urn:acme:orders:operation:refund", "urn:urn-forge:core:rule:minimum"]);
    assert.deepEqual(failure(() => module["settle"]?.({ amount: d("1"), owed: d("3") })), ["urn:acme:orders:operation:settle", "urn:acme:orders:rule:covers"]);
    assert.deepEqual(JSON.parse(JSON.stringify(module["settle"]?.({ amount: d("3"), owed: d("3") }))), { amount: "3" });
    const order = rt.cast(module["OrderSchema"] as never, { lines: [{ price: 1 }], discount: 2 }, "test");
    assert.deepEqual(failure(() => module["total"]?.(order)), ["urn:acme:orders:operation:total", "urn:acme:orders:rule:grown"]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the gen code picks the output by its guards, and the hand code gives its value", async () => {
  const { directory, module, rt } = await loaded();
  try {
    const order = (value: unknown) => rt.cast(module["OrderSchema"] as never, value, "test");
    assert.deepEqual(JSON.parse(JSON.stringify(module["classify"]?.(order({ lines: [], discount: 2 })))), { output: "discounted", value: "2" });
    assert.deepEqual(module["classify"]?.(order({ lines: [] })), { output: "full" });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
