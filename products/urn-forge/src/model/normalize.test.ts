import assert from "node:assert/strict";
import { test } from "node:test";
import type { ContractFile } from "../contract/header.ts";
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
    "  compatibility:",
    "    callers: ignore-unknown",
    ...(uses.length === 0 ? ["uses: none"] : ["uses:", ...uses.map((line) => `  ${line}`)]),
    "definitions:",
    ...definitions.map((line) => `  ${line}`),
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const definition = (name: string, lines: string[]): string[] => [`${name}:`, "  description: A part of the test", "  intent: Gives the test a part", ...lines.map((line) => `  ${line}`)];

const MONEY = file("money", ["urn:urn-forge:core: 0.1.0"], [
  ...definition("amount", ["type: decimal", "type-parameters: none", "rules:", "  - urn:urn-forge:core:rule:scale:", "      digits: 2"]),
  ...definition("old-amount", ["type: decimal", "type-parameters: none", "rules: none", "deprecated: true"]),
]);

const BILLING = file("billing", ["urn:acme:money: 1.2.0", "urn:urn-forge:core: 0.1.0"], [
  ...definition("cents", ["type: urn:acme:money:definition:amount", "type-parameters: none", "rules:", "  - urn:urn-forge:core:rule:minimum:", "      bound: 1.5"]),
  ...definition("line", [
    "type: object",
    "type-parameters: none",
    "properties:",
    "  id: string",
    "  price: urn:acme:billing:definition:cents",
    "  note: string",
    "identifier: id",
    "rules:",
    "  - urn:urn-forge:core:rule:required:",
    "      properties:",
    "        - id",
    "        - price",
  ]),
  ...definition("lines", ["type:", "  urn:urn-forge:core:definition:list-of:", "    t: urn:acme:billing:definition:line", "type-parameters: none", "rules: none"]),
  ...definition("index", ["type: map", "type-parameters:", "  t:", "    - string", "    - decimal", "keys: string", "values: t", "rules: none"]),
  ...definition("line-id", ["type: string", "type-parameters: none", "identifies: urn:acme:billing", "rules: none"]),
  ...definition("amount-or-text", ["type: union", "type-parameters: none", "variants:", "  amount: decimal", "  text: string", "  lines: urn:acme:billing:definition:lines", "rules: none"]),
  ...definition("tagged", ["type: union", "type-parameters: none", "variants:", "  line: urn:acme:billing:definition:line", "  other: urn:acme:billing:definition:line", "tag: kind", "rules: none"]),
  ...definition("status", ["type: string", "type-parameters: none", "rules:", "  - urn:urn-forge:core:rule:enum:", "      choices:", "        - draft", "        - paid"]),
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
    callers: "ignore-unknown",
  });
  assert.deepEqual(billing?.uses, { "urn:acme:money": "1.2.0", "urn:urn-forge:core": "0.1.0" });
  assert.deepEqual(models["money.contract.yaml"]?.uses, { "urn:urn-forge:core": "0.1.0" });
});

test("a narrowing keeps the definition it narrows, its own rules and its base kind, with each value tagged", () => {
  assert.deepEqual(billing?.definitions["cents"], {
    urn: "urn:acme:billing:definition:cents",
    description: "A part of the test",
    intent: "Gives the test a part",
    kind: "decimal",
    narrows: { ref: "urn:acme:money:definition:amount", arguments: {} },
    typeParameters: {},
    rules: [{ rule: "urn:urn-forge:core:rule:minimum", arguments: { bound: { decimal: "1.5" } } }],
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
  assert.deepEqual(line?.rules, [{ rule: "urn:urn-forge:core:rule:required", arguments: { properties: { list: [{ string: "id" }, { string: "price" }] } } }]);
});

test("a generic application keeps its arguments, and a type parameter keeps its kinds", () => {
  assert.deepEqual(billing?.definitions["lines"]?.narrows, {
    ref: "urn:urn-forge:core:definition:list-of",
    arguments: { t: { ref: "urn:acme:billing:definition:line", arguments: {} } },
  });
  assert.equal(billing?.definitions["lines"]?.kind, "array");
  const index = billing?.definitions["index"];
  assert.deepEqual(index?.typeParameters, { t: ["string", "decimal"] });
  assert.deepEqual([index?.kind, index?.keys, index?.values], ["map", { kind: "string" }, { parameter: "t" }]);
});

test("a union with no tag gives each variant its JSON type, and a tagged union gives none", () => {
  assert.deepEqual(billing?.definitions["amount-or-text"]?.variants, {
    amount: { type: { kind: "decimal" }, json: "number" },
    lines: { type: { ref: "urn:acme:billing:definition:lines", arguments: {} }, json: "array" },
    text: { type: { kind: "string" }, json: "string" },
  });
  assert.deepEqual(billing?.definitions["tagged"]?.variants, { line: { type: { ref: "urn:acme:billing:definition:line", arguments: {} } }, other: { type: { ref: "urn:acme:billing:definition:line", arguments: {} } } });
  assert.equal(billing?.definitions["tagged"]?.tag, "kind");
});

test("every value names its kind, as a literal of a body does", () => {
  assert.deepEqual(billing?.definitions["status"]?.rules, [{ rule: "urn:urn-forge:core:rule:enum", arguments: { choices: { list: [{ string: "draft" }, { string: "paid" }] } } }]);
});

test("a definition keeps the contract it identifies and whether it is deprecated", () => {
  assert.equal(billing?.definitions["line-id"]?.identifies, "urn:acme:billing");
  assert.equal(models["money.contract.yaml"]?.definitions["old-amount"]?.deprecated, true);
});

test("a set with a warning still builds, and a set with an error gives its problems and no model", () => {
  assert.deepEqual(
    (built.problems["billing.contract.yaml"] ?? []).map((problem) => `${problem.severity} ${problem.rule}`),
    ["warning urn:urn-forge:contract-language:rule:deprecated-part"],
  );
  assert.ok(built.models !== undefined);
  const broken = buildModels([file("billing", [], definition("line", ["type: urn:acme:billing:definition:missing", "type-parameters: none", "rules: none"]))]);
  assert.equal(broken.models, undefined);
  assert.deepEqual(
    (broken.problems["billing.contract.yaml"] ?? []).map((problem) => problem.rule),
    ["urn:urn-forge:contract-language:rule:known-part"],
  );
});

test("the model of each given file is built, and the core contract gets none", () => {
  assert.deepEqual(Object.keys(models).sort(), ["billing.contract.yaml", "money.contract.yaml"]);
});
