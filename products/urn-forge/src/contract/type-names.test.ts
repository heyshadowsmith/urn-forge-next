import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const block = (key: string, lines: string): string[] => (lines === "none" ? [`${key}: none`] : [`${key}:`, ...lines.split("\n").map((line) => `  ${line}`)]);

const contract = (sections: { uses?: string; definitions?: string; operations?: string }): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility:",
    "    callers: refuse-unknown",
    ...block("uses", sections.uses ?? "none"),
    ...block("definitions", sections.definitions ?? "none"),
    "rules: none",
    ...block("operations", sections.operations ?? "none"),
    "",
  ].join("\n");

const definition = (name: string, fields: string): string => {
  const defaults = ["description: A value", "intent: Names a value", "type-parameters: none", "rules: none"].filter((line) => !fields.includes(`${line.split(":")[0] ?? ""}:`));
  return [`${name}:`, ...[...defaults, ...fields.split("\n")].map((line) => `  ${line}`)].join("\n");
};

const operation = (name: string, input: string, value: string, extra = ""): string =>
  [
    `${name}:`,
    "  description: Pays an invoice",
    "  intent: Settles what a customer owes",
    ...(extra === "" ? ["  type-parameters: none"] : extra.split("\n").map((line) => `  ${line}`)),
    ...(input.includes("\n") ? ["  input:", ...input.split("\n").map((line) => `    ${line}`)] : [`  input: ${input}`]),
    "  outputs:",
    "    - result:",
    ...(value.includes("\n") ? ["        value:", ...value.split("\n").map((line) => `          ${line}`)] : [`        value: ${value}`]),
    "        rules: none",
    "        when: always",
    "  rules: none",
    "  body: none",
  ].join("\n");

const problems = (sections: { uses?: string; definitions?: string; operations?: string }): string[] =>
  checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => `${problem.path} ${problem.rule}`);

const RULE = "urn:urn-forge:contract-language:rule";
const LIST = definition("list-of", "type: array\ntype-parameters:\n  t: any\nitems: t");

test("each name in a type resolves to a kind, a type parameter, a definition or a used definition", () => {
  const definitions = [
    LIST,
    definition("amount", "type: decimal"),
    definition("line", "type: object\nproperties:\n  label: string\n  amount: amount\n  price: money\n  tags:\n    list-of:\n      t: string"),
    definition("pair", "type: object\ntype-parameters:\n  t: any\nproperties:\n  left: t\n  right:\n    list-of:\n      t: t"),
    definition("totals", "type: map\nkeys: string\nvalues:\n  list-of:\n    t:\n      list-of:\n        t: amount"),
    definition("step", "type: object\nproperties:\n  run:\n    function:\n      takes:\n        total: amount\n        item: line\n      gives: amount"),
    definition("payment", "type: union\nvariants:\n  card: line\n  cash: amount"),
  ].join("\n");
  const operations = [operation("pay", "line", "none"), operation("pick", "t", "t", "type-parameters:\n  t: any")].join("\n");
  assert.deepEqual(problems({ uses: "- urn:acme:money:definition:money", definitions, operations }), []);
});

test("a name that resolves to nothing is refused at its path", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  amount: amout") }), [`/definitions/line/properties/amount ${RULE}:known-type`]);
  assert.deepEqual(problems({ definitions: definition("lines", "type: array\nitems: lien") }), [`/definitions/lines/items ${RULE}:known-type`]);
  assert.deepEqual(problems({ definitions: definition("price", "type: amount") }), [`/definitions/price/type ${RULE}:known-type`]);
  assert.deepEqual(problems({ definitions: [LIST, definition("lines", "type:\n  list-of:\n    t: lien")].join("\n") }), [`/definitions/lines/type/list-of/t ${RULE}:known-type`]);
  assert.deepEqual(problems({ operations: operation("pay", "payment", "receipt") }), [`/operations/pay/input ${RULE}:known-type`, `/operations/pay/outputs/0/result/value ${RULE}:known-type`]);
});

test("a type parameter is known only inside its own part", () => {
  const definitions = [definition("box", "type: object\ntype-parameters:\n  t: any\nproperties:\n  item: t"), definition("other", "type: object\nproperties:\n  item: t")].join("\n");
  assert.deepEqual(problems({ definitions }), [`/definitions/other/properties/item ${RULE}:known-type`]);
});

test("none is a type only as the value of an output, and other reserved words are no type", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  gone: none\n  any: any") }), [
    `/definitions/line/properties/gone ${RULE}:known-type`,
    `/definitions/line/properties/any ${RULE}:known-type`,
  ]);
  assert.deepEqual(problems({ operations: operation("pay", "none", "always") }), [`/operations/pay/input ${RULE}:known-type`, `/operations/pay/outputs/0/result/value ${RULE}:known-type`]);
});

test("a used part that is not a definition is no type", () => {
  const uses = "- urn:urn-forge:standard:rule:minimum\n- urn:urn-forge:core:operation:size";
  assert.deepEqual(problems({ uses, definitions: definition("line", "type: object\nproperties:\n  low: minimum\n  count: size") }), [
    `/definitions/line/properties/low ${RULE}:type-is-a-definition`,
    `/definitions/line/properties/count ${RULE}:type-is-a-definition`,
  ]);
});

test("the type arguments of a generic definition name each of its type parameters once", () => {
  const pair = definition("pair", "type: object\ntype-parameters:\n  k: any\n  v: any\nproperties:\n  key: k\n  value: v");
  const uses = (type: string): string[] => problems({ definitions: [LIST, pair, definition("use", `type: object\nproperties:\n  x:\n${type}`)].join("\n") });
  assert.deepEqual(uses("    pair:\n      k: string\n      v: decimal"), []);
  assert.deepEqual(uses("    pair:\n      k: string"), [`/definitions/use/properties/x/pair ${RULE}:type-arguments-match`]);
  assert.deepEqual(uses("    pair:\n      k: string\n      v: decimal\n      w: decimal"), [`/definitions/use/properties/x/pair ${RULE}:type-arguments-match`]);
  assert.deepEqual(uses("    decimal:\n      t: string"), [`/definitions/use/properties/x/decimal ${RULE}:type-arguments-match`]);
  assert.deepEqual(uses("    use:\n      t: string"), [`/definitions/use/properties/x/use ${RULE}:type-arguments-match`]);
  assert.deepEqual(problems({ definitions: [LIST, definition("use", "type: object\nproperties:\n  x: list-of")].join("\n") }), [`/definitions/use/properties/x ${RULE}:type-arguments-match`]);
  const param = definition("box", "type: object\ntype-parameters:\n  t: any\nproperties:\n  x:\n    t:\n      u: string");
  assert.deepEqual(problems({ definitions: param }), [`/definitions/box/properties/x/t ${RULE}:type-arguments-match`]);
});

test("a function type takes a map of inputs and gives one type", () => {
  const run = (fields: string): string[] => problems({ definitions: definition("step", `type: object\nproperties:\n  run:\n    function:\n${fields}`) });
  assert.deepEqual(run("      takes: none\n      gives: decimal"), []);
  assert.deepEqual(run("      takes:\n        total: decimal"), [`/definitions/step/properties/run/function ${RULE}:type-arguments-match`]);
  assert.deepEqual(run("      takes: none\n      gives: decimal\n      throws: string"), [`/definitions/step/properties/run/function ${RULE}:type-arguments-match`]);
  assert.deepEqual(run("      takes:\n        total: totl\n      gives: decimal"), [`/definitions/step/properties/run/function/takes/total ${RULE}:known-type`]);
  assert.deepEqual(problems({ definitions: definition("step", "type: object\nproperties:\n  run: function") }), [`/definitions/step/properties/run ${RULE}:type-arguments-match`]);
});

test("the type arguments of a used definition are resolved, and their names wait for its contract", () => {
  const uses = "- urn:acme:money:definition:priced";
  assert.deepEqual(problems({ uses, definitions: definition("line", "type: object\nproperties:\n  price:\n    priced:\n      currency: string") }), []);
  assert.deepEqual(problems({ uses, definitions: definition("line", "type: object\nproperties:\n  price:\n    priced:\n      currency: strng") }), [`/definitions/line/properties/price/priced/currency ${RULE}:known-type`]);
});

test("a type parameter may not take the name of another part", () => {
  const box = (name: string): string => definition("box", `type: object\ntype-parameters:\n  ${name}: any\nproperties:\n  item: ${name}`);
  assert.deepEqual(problems({ definitions: [definition("amount", "type: decimal"), box("amount")].join("\n") }), [`/definitions/box/type-parameters/amount ${RULE}:one-meaning-per-name`]);
  assert.deepEqual(problems({ uses: "- urn:urn-forge:core:operation:size", definitions: box("size") }), [`/definitions/box/type-parameters/size ${RULE}:one-meaning-per-name`]);
  assert.deepEqual(problems({ definitions: box("pay"), operations: operation("pay", "decimal", "decimal") }), [`/definitions/box/type-parameters/pay ${RULE}:one-meaning-per-name`]);
});

test("names are resolved only when the shape of the contract is right", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  amount: amout\nscale: 2") }), ["/definitions/line/scale urn:urn-forge:contract-language:definition:definition"]);
});
