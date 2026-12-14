import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const ISSUE = "urn:urn-forge:core:issue";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));
const checkContractFile = (name: string, text: string) => checkContractFiles([{ name, text }, ...fixtures])[name] ?? [];

interface Sections {
  uses?: string;
  definitions?: string;
  rules?: string;
  operations?: string;
}

const block = (key: string, lines: string): string[] => (lines === "none" ? [`${key}: none`] : [`${key}:`, ...lines.split("\n").map((line) => `  ${line}`)]);

const contract = (sections: Sections): string =>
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
    ...block("rules", sections.rules ?? "none"),
    ...block("operations", sections.operations ?? "none"),
    "",
  ].join("\n");

const indent = (text: string, spaces: string): string[] => text.split("\n").map((line) => `${spaces}${line}`);
const field = (key: string, value: string, spaces: string): string[] => (value.includes("\n") || value.includes(": ") ? [`${spaces}${key}:`, ...indent(value, `${spaces}  `)] : [`${spaces}${key}: ${value}`]);

const definition = (name: string, fields: string): string => {
  const defaults = ["description: A value", "intent: Names a value", "type-parameters: none", "rules: none"].filter((line) => !fields.includes(`${line.split(":")[0] ?? ""}:`));
  return [`${name}:`, ...indent([...defaults, ...fields.split("\n")].join("\n"), "  ")].join("\n");
};

const operation = (name: string, input: string, value: string, parameters = "none", body = "none"): string =>
  [
    `${name}:`,
    "  description: Pays an invoice",
    "  intent: Settles what a customer owes",
    ...field("type-parameters", parameters, "  "),
    ...field("input", input, "  "),
    "  outputs:",
    "    - result:",
    ...field("value", value, "        "),
    "        rules: none",
    "        when: always",
    "  rules: none",
    ...field("body", body, "  "),
  ].join("\n");

const rule = (name: string, check: string): string =>
  [`${name}:`, "  description: A rule", "  intent: Keeps totals", "  applies-to:", "    - decimal", `  check: ${check}`, "  failure-message: Must total", "  fix: Add again", "  severity: error"].join("\n");

const problems = (sections: Sections): string[] => checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => `${problem.path} ${problem.rule}`);

const RULE = "urn:urn-forge:contract-checking:rule";
const OWN = "urn:acme:billing";
const own = (sort: string, name: string): string => `${OWN}:${sort}:${name}`;
const LIST = definition("list-of", "type: array\ntype-parameters:\n  t: any\nitems: t");

test("each reference names a kind, a type parameter or a part by its URN", () => {
  const definitions = [
    LIST,
    definition("amount", "type: decimal"),
    definition("line", `type: object\nproperties:\n  label: string\n  amount: ${own("definition", "amount")}\n  sku: urn:acme:catalog:definition:sku-code\n  tags:\n    ${own("definition", "list-of")}:\n      t: string`),
    definition("pair", `type: object\ntype-parameters:\n  t: any\nproperties:\n  left: t\n  right:\n    ${own("definition", "list-of")}:\n      t: t`),
    definition("step", `type: object\nproperties:\n  run:\n    function:\n      takes:\n        total: ${own("definition", "amount")}\n        item: ${own("definition", "line")}\n      gives: decimal`),
    definition("total", `type: decimal\nrules:\n  - urn:urn-forge:core:rule:minimum:\n      bound: 0\n  - ${own("rule", "total-matches")}: none`),
  ].join("\n");
  const operations = [operation("pay", own("definition", "line"), "none"), operation("pick", "t", "t", "t: any"), operation("total", "decimal", "decimal")].join("\n");
  assert.deepEqual(
    problems({ uses: "urn:acme:catalog: 2.1.0\nurn:urn-forge:core: 0.1.0", definitions, rules: rule("total-matches", own("operation", "total")), operations }),
    [],
  );
});

test("a name that is not a kind or a type parameter of its part is refused", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  amount: amount") }), [`/definitions/line/properties/amount ${RULE}:known-part`]);
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  gone: none\n  any: any") }), [
    `/definitions/line/properties/gone ${RULE}:known-part`,
    `/definitions/line/properties/any ${RULE}:known-part`,
  ]);
  const box = [definition("box", "type: object\ntype-parameters:\n  t: any\nproperties:\n  item: t"), definition("other", "type: object\nproperties:\n  item: t")].join("\n");
  assert.deepEqual(problems({ definitions: box }), [`/definitions/other/properties/item ${RULE}:known-part`]);
});

test("a URN of this contract names a part that exists", () => {
  assert.deepEqual(problems({ definitions: definition("line", `type: object\nproperties:\n  amount: ${own("definition", "amout")}`) }), [`/definitions/line/properties/amount ${RULE}:known-part`]);
  assert.deepEqual(problems({ definitions: definition("total", `type: decimal\nrules:\n  - ${own("rule", "total-matchs")}: none`) }), [`/definitions/total/rules/0/${own("rule", "total-matchs")} ${RULE}:known-part`]);
  assert.deepEqual(problems({ rules: rule("total-matches", own("operation", "totl")) }), [`/rules/total-matches/check ${RULE}:known-part`]);
  assert.deepEqual(problems({ operations: operation("pay", "decimal", own("definition", "receipt")) }), [`/operations/pay/outputs/0/result/value ${RULE}:known-part`]);
});

test("each URN names a part of the sort that its place needs", () => {
  const uses = "urn:acme:checks: 1.0.0";
  assert.deepEqual(problems({ uses, definitions: definition("line", "type: object\nproperties:\n  check: urn:acme:checks:operation:total") }), [`/definitions/line/properties/check ${RULE}:right-sort`]);
  assert.deepEqual(problems({ uses, definitions: definition("total", "type: decimal\nrules:\n  - urn:acme:checks:definition:total: none") }), [
    `/definitions/total/rules/0/urn:acme:checks:definition:total ${RULE}:right-sort`,
  ]);
  assert.deepEqual(problems({ uses, rules: rule("total-matches", "urn:acme:checks:rule:total") }), [`/rules/total-matches/check ${RULE}:right-sort`]);
});

test("a URN of the wrong sort is refused with a message that names the sort of its place", () => {
  const uses = "urn:acme:checks: 1.0.0";
  const messages = (sections: Sections): string[] => checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => problem.message);
  assert.deepEqual(messages({ uses, definitions: definition("line", "type: object\nproperties:\n  check: urn:acme:checks:operation:total") }), ["Must name a definition"]);
  assert.deepEqual(messages({ uses, definitions: definition("total", "type: decimal\nrules:\n  - urn:acme:checks:definition:total: none") }), ["Must name a rule"]);
  assert.deepEqual(messages({ uses, rules: rule("total-matches", "urn:acme:checks:rule:total") }), ["Must name an operation"]);
});

test("a URN of another contract needs that contract in uses", () => {
  assert.deepEqual(problems({ definitions: definition("total", "type: decimal\nrules:\n  - urn:urn-forge:core:rule:minimum:\n      bound: 0") }), [
    `/definitions/total/rules/0/urn:urn-forge:core:rule:minimum ${RULE}:listed-contract`,
  ]);
  assert.deepEqual(problems({ rules: rule("total-matches", "urn:acme:checks:operation:total") }), [`/rules/total-matches/check ${RULE}:listed-contract`]);
});

test("a URN in a body names a contract in uses", () => {
  const body = "urn:acme:math:operation:add:\n  left:\n    decimal: 1\n  right:\n    decimal: 2";
  assert.deepEqual(problems({ uses: "urn:acme:math: 1.0.0", operations: operation("total", "decimal", "decimal", "none", body) }), []);
});

test("parts in different sections may share a name", () => {
  assert.deepEqual(problems({ definitions: definition("total", "type: decimal"), rules: rule("total", own("operation", "total")), operations: operation("total", own("definition", "total"), "decimal") }), []);
});

test("the type arguments of a generic definition of this contract name each of its type parameters once", () => {
  const pair = definition("pair", "type: object\ntype-parameters:\n  k: any\n  v: any\nproperties:\n  key: k\n  value: v");
  const uses = (type: string): string[] => problems({ definitions: [LIST, pair, definition("use", `type: object\nproperties:\n  x:\n${type}`)].join("\n") });
  const PAIR = own("definition", "pair");
  assert.deepEqual(uses(`    ${PAIR}:\n      k: string\n      v: decimal`), []);
  assert.deepEqual(uses(`    ${PAIR}:\n      k: string`), [`/definitions/use/properties/x/${PAIR} ${RULE}:type-arguments-match`]);
  assert.deepEqual(uses(`    ${PAIR}:\n      k: string\n      v: decimal\n      w: decimal`), [`/definitions/use/properties/x/${PAIR} ${RULE}:type-arguments-match`]);
  assert.deepEqual(uses("    decimal:\n      t: string"), [`/definitions/use/properties/x/decimal ${RULE}:type-arguments-match`]);
  assert.deepEqual(uses(`    ${own("definition", "use")}:\n      t: string`), [`/definitions/use/properties/x/${own("definition", "use")} ${RULE}:type-arguments-match`]);
  assert.deepEqual(problems({ definitions: [LIST, definition("use", `type: object\nproperties:\n  x: ${own("definition", "list-of")}`)].join("\n") }), [`/definitions/use/properties/x ${RULE}:type-arguments-match`]);
});

test("the type arguments of a definition of another contract are resolved, and their names wait for its contract", () => {
  const uses = "urn:acme:money: 1.0.0";
  const price = (currency: string): string => definition("line", `type: object\nproperties:\n  price:\n    urn:acme:money:definition:priced:\n      currency: ${currency}`);
  assert.deepEqual(problems({ uses, definitions: price("string") }), []);
  assert.deepEqual(problems({ uses, definitions: price("strng") }), [`/definitions/line/properties/price/urn:acme:money:definition:priced/currency ${RULE}:known-part`]);
});

test("a function type takes a map of inputs and gives one type", () => {
  const run = (fields: string): string[] => problems({ definitions: definition("step", `type: object\nproperties:\n  run:\n    function:\n${fields}`) });
  assert.deepEqual(run("      takes: none\n      gives: decimal"), []);
  assert.deepEqual(run("      takes:\n        total: decimal"), [`/definitions/step/properties/run/function ${RULE}:type-arguments-match`]);
  assert.deepEqual(run("      takes:\n        total: totl\n      gives: decimal"), [`/definitions/step/properties/run/function/takes/total ${RULE}:known-part`]);
});

test("references are resolved only when the shape of the contract is right", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  amount: amout\nscale: 2") }), [`/definitions/line/scale ${ISSUE}:unknown-key`]);
});
