import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { ContractFile } from "../contract/check-set.ts";
import { buildModels } from "./normalize.ts";

const file = (domain: string, uses: string[], definitions: string[]): ContractFile => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.2.0",
    `  description: The ${domain} of the test`,
    "  intent: Gives the test a contract to model",
    ...(uses.length === 0 ? ["uses: none"] : ["uses:", ...uses.map((line) => `  ${line}`)]),
    "definitions:",
    ...definitions.map((line) => `  ${line}`),
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const definition = (name: string, lines: string[]): string[] => [`${name}:`, "  description: A part of the test", "  intent: Gives the test a part", ...lines.map((line) => `  ${line}`)];

const MONEY = file("money", ["urn:urn-smith:core: 0.1.0"], [
  ...definition("amount", ["type: decimal", "type-parameters: none", "rules:", "  - urn:urn-smith:core:rule:at-most-fraction-digits:", "      digits: 2"]),
  ...definition("old-amount", ["type: decimal", "type-parameters: none", "rules: none", "deprecated: true"]),
]);

const BILLING = file("billing", ["urn:acme:money: 1.2.0", "urn:urn-smith:core: 0.1.0"], [
  ...definition("cents", ["type: urn:acme:money:definition:amount", "type-parameters: none", "rules:", "  - urn:urn-smith:core:rule:at-least-bound:", "      bound: 1.5"]),
  ...definition("line", [
    "type: object",
    "type-parameters: none",
    "properties:",
    "  id: string",
    "  price: urn:acme:billing:definition:cents",
    "  note: string",
    "identifier: id",
    "rules:",
    "  - urn:urn-smith:core:rule:required-properties:",
    "      properties:",
    "        - id",
    "        - price",
  ]),
  ...definition("lines", ["type:", "  urn:urn-smith:core:definition:list-of:", "    t: urn:acme:billing:definition:line", "type-parameters: none", "rules: none"]),
  ...definition("index", ["type: map", "type-parameters:", "  t:", "    - string", "    - decimal", "keys: string", "values: t", "rules: none"]),
  ...definition("line-id", ["type: string", "type-parameters: none", "identifies: urn:acme:billing", "rules: none"]),
  ...definition("tagged", ["type: union", "type-parameters: none", "variants:", "  line: urn:acme:billing:definition:line", "  other: urn:acme:billing:definition:line", "rules: none"]),
  ...definition("status", ["type: string", "type-parameters: none", "rules:", "  - urn:urn-smith:core:rule:one-of-choices:", "      choices:", "        - draft", "        - paid"]),
  ...definition("absent", ["type: string", "type-parameters: none", "rules:", "  - urn:urn-smith:core:rule:matches-pattern:", "      pattern: none"]),
  ...definition("legacy", ["type: urn:acme:money:definition:old-amount", "type-parameters: none", "rules: none"]),
]);

const built = buildModels([MONEY, BILLING]);
const models = built.models ?? {};
const billing = models["billing.contract.yaml"];

test("the model of a contract holds its header and the versions it uses", () => {
  assert.deepEqual(billing?.contract, {
    urn: "urn:acme:billing",
    namespace: "acme",
    domain: "billing",
    version: "1.2.0",
    description: "The billing of the test",
    intent: "Gives the test a contract to model",
  });
  assert.deepEqual(billing?.uses, { "urn:acme:money": "1.2.0", "urn:urn-smith:core": "0.1.0" });
  assert.deepEqual(models["money.contract.yaml"]?.uses, { "urn:urn-smith:core": "0.1.0" });
});

test("a narrowing keeps the definition it narrows, its own rules and its base kind, with each value tagged", () => {
  assert.deepEqual(billing?.definitions["cents"], {
    urn: "urn:acme:billing:definition:cents",
    description: "A part of the test",
    intent: "Gives the test a part",
    kind: "decimal",
    narrows: { ref: "urn:acme:money:definition:amount", arguments: {} },
    typeParameters: {},
    rules: [{ rule: "urn:urn-smith:core:rule:at-least-bound", arguments: { bound: { decimal: "1.5" } } }],
    deprecated: false,
  });
});

test("an object marks each property required or not, and keeps its required rule and its identifier", () => {
  const line = billing?.definitions["line"];
  assert.deepEqual(line?.properties, {
    id: { type: { kind: "string" }, required: true },
    note: { type: { kind: "string" }, required: false },
    price: { type: { ref: "urn:acme:billing:definition:cents", arguments: {} }, required: true },
  });
  assert.equal(line?.identifier, "id");
  assert.deepEqual(line?.rules, [{ rule: "urn:urn-smith:core:rule:required-properties", arguments: { properties: { list: [{ string: "id" }, { string: "price" }] } } }]);
});

test("a generic application keeps its arguments, and a type parameter keeps its kinds", () => {
  assert.deepEqual(billing?.definitions["lines"]?.narrows, {
    ref: "urn:urn-smith:core:definition:list-of",
    arguments: { t: { ref: "urn:acme:billing:definition:line", arguments: {} } },
  });
  assert.equal(billing?.definitions["lines"]?.kind, "array");
  const index = billing?.definitions["index"];
  assert.deepEqual(index?.typeParameters, { t: ["string", "decimal"] });
  assert.deepEqual([index?.kind, index?.keys, index?.values], ["map", { kind: "string" }, { parameter: "t" }]);
});

test("a union has the tag kind, and gives its variants no JSON type", () => {
  const line = { type: { ref: "urn:acme:billing:definition:line", arguments: {} } };
  assert.deepEqual(billing?.definitions["tagged"]?.variants, { line, other: line });
  assert.equal(billing?.definitions["tagged"]?.tag, "kind");
});

test("every value names its kind", () => {
  assert.deepEqual(billing?.definitions["status"]?.rules, [{ rule: "urn:urn-smith:core:rule:one-of-choices", arguments: { choices: { list: [{ string: "draft" }, { string: "paid" }] } } }]);
});

test("a rule argument written none is the text none for a parameter that is a text", () => {
  assert.deepEqual(billing?.definitions["absent"]?.rules, [{ rule: "urn:urn-smith:core:rule:matches-pattern", arguments: { pattern: { string: "none" } } }]);
});

test("a rule argument written none is an empty list or map inside another argument, and when the input of the check narrows another", () => {
  const own = (sort: string, name: string): string => `urn:acme:words:${sort}:${name}`;
  const listOf = (item: string): string => `\n          urn:urn-smith:core:definition:list-of:\n            t: ${item}`;
  const words = {
    name: "words.contract.yaml",
    text: `contract:
  namespace: acme
  domain: words
  version: 1.0.0
  description: The words of the test
  intent: Gives the test a rule with nested arguments
uses:
  urn:urn-smith:core: 0.1.0
definitions:
${[
      ...definition("row", [`type:${listOf("string")}`, "type-parameters: none", "rules: none"]),
      ...definition("index", ["type: map", "type-parameters: none", "keys: string", `values: ${own("definition", "row")}`, "rules: none"]),
      ...definition("base", ["type: object", "type-parameters: none", "properties:", "  value: string", `  rows:${listOf(own("definition", "row"))}`, `  index: ${own("definition", "index")}`, "rules:", "  - urn:urn-smith:core:rule:required-properties:", "      properties:", "        - value", "        - rows", "        - index"]),
      ...definition("narrow", [`type: ${own("definition", "base")}`, "type-parameters: none", "rules: none"]),
      ...definition("word", ["type: string", "type-parameters: none", "rules:", `  - ${own("rule", "listed")}:`, "      rows:", "        - none", "        - - none", "      index:", "        a: none"]),
      ...definition("bare", ["type: string", "type-parameters: none", "rules:", `  - ${own("rule", "listed")}:`, "      rows: none", "      index: none"]),
    ]
      .map((line) => `  ${line}`)
      .join("\n")}
rules:
  listed:
    description: A rule of the test
    intent: Takes lists and maps
    applies-to:
      - string
    check: ${own("operation", "listed-check")}
    failure-message: Must be listed
    fix: List the word
    severity: error
operations:
  listed-check:
    description: The check of the test
    intent: Checks the rule listed
    type-parameters: none
    input: ${own("definition", "narrow")}
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
`,
  };
  const found = buildModels([words]);
  const model = found.models?.["words.contract.yaml"];
  assert.ok(model !== undefined, JSON.stringify(found.problems));
  assert.deepEqual(model.definitions["word"]?.rules[0]?.arguments, { rows: { list: [{ list: [] }, { list: [{ string: "none" }] }] }, index: { map: { a: { list: [] } } } });
  assert.deepEqual(model.definitions["bare"]?.rules[0]?.arguments, { rows: { list: [] }, index: { map: {} } });
});

test("a definition keeps the contract it identifies and whether it is deprecated", () => {
  assert.equal(billing?.definitions["line-id"]?.identifies, "urn:acme:billing");
  assert.equal(models["money.contract.yaml"]?.definitions["old-amount"]?.deprecated, true);
});

test("a set with a warning still builds, and a set with an error gives its problems and no model", () => {
  assert.deepEqual(
    (built.problems["billing.contract.yaml"] ?? []).map((problem) => `${problem.severity} ${problem.rule}`),
    ["warning urn:urn-smith:contract-checking:rule:deprecated-part"],
  );
  assert.ok(built.models !== undefined);
  const broken = buildModels([file("billing", [], definition("line", ["type: urn:acme:billing:definition:missing", "type-parameters: none", "rules: none"]))]);
  assert.equal(broken.models, undefined);
  assert.deepEqual(
    (broken.problems["billing.contract.yaml"] ?? []).map((problem) => problem.rule),
    ["urn:urn-smith:contract-checking:rule:known-part"],
  );
});

test("the model of each given file is built, and the core contract gets none", () => {
  assert.deepEqual(Object.keys(models).sort(), ["billing.contract.yaml", "money.contract.yaml"]);
});

const fixture = (name: string): ContractFile => ({ name, text: readFileSync(new URL(`../../fixtures/messages/${name}`, import.meta.url), "utf8") });

test("the model of a lifecycle holds its subject, the states of its property and each transition in order", () => {
  const shop = buildModels([fixture("shop.contract.yaml"), fixture("people.contract.yaml")]).models?.["shop.contract.yaml"];
  assert.deepEqual(shop?.lifecycles, {
    order: {
      urn: "urn:acme:shop:lifecycle:order",
      description: "The states of an order",
      intent: "Shows each way that an order can change",
      subject: "urn:acme:shop:definition:order",
      stateProperty: "status",
      states: ["open", "paid", "sent"],
      initial: ["open"],
      final: ["sent"],
      transitions: [
        { operation: "urn:acme:shop:operation:pay", from: ["open"], to: ["paid"] },
        { operation: "urn:acme:shop:operation:pack", from: ["paid"], to: ["sent"] },
      ],
    },
  });
});

test("a contract with no lifecycle, or with lifecycles none, gives the same model with no lifecycles in it", () => {
  const none = { ...MONEY, text: `${MONEY.text}lifecycles: none\n` };
  assert.ok(!("lifecycles" in models["money.contract.yaml"]!));
  assert.deepEqual(buildModels([none]).models?.["money.contract.yaml"], models["money.contract.yaml"]);
});

test("a lifecycle with final none has no final states in its model", () => {
  const shop = fixture("shop.contract.yaml");
  const again = "      - urn:acme:shop:operation:reopen:\n          from:\n            - sent\n          to:\n            - open\n";
  const operation = "  reopen:\n    description: Opens an order again\n    intent: Moves the order from sent to open\n    type-parameters: none\n    input: urn:acme:shop:definition:order\n    outputs:\n      - done:\n          value: urn:acme:shop:definition:order\n          rules: none\n          when: always\n    rules: none\n";
  const text = `${shop.text.replace("    final:\n      - sent\n", "    final: none\n").replace("lifecycles:\n", `${operation}lifecycles:\n`)}${again}`;
  assert.deepEqual(buildModels([{ ...shop, text }, fixture("people.contract.yaml")]).models?.["shop.contract.yaml"]?.lifecycles?.["order"]?.final, []);
});
