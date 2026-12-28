import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFiles } from "./check-set.ts";

const NAME = "shop.contract.yaml";
const CORE = "urn:urn-smith:core";

const contract = (definitions: string, version = "1.0.0"): string => `contract:
  namespace: acme
  domain: shop
  version: ${version}
  description: The orders of a shop
  intent: Prices each order in the same way
uses:
  ${CORE}: 0.1.0
definitions:
${definitions}rules: none
operations: none
`;

const definition = (name: string, rest: string): string => `  ${name}:
    description: A ${name}
    intent: Tries a fix
    type-parameters: none
${rest}`;

const sale = (type: string): string => definition("sale", `    type: object
    properties:
      count: ${type}
    rules:
      - ${CORE}:rule:required-properties:
          properties: none
`);

const problemsOf = (text: string) => checkContractFiles([{ name: NAME, text }])[NAME] ?? [];

const only = (text: string) => {
  const problems = problemsOf(text);
  assert.equal(problems.length, 1, JSON.stringify(problems));
  return problems[0]!;
};

const indented = (text: string | undefined): string => (text ?? "").split("\n").map((line) => `    ${line}\n`).join("");

test("a version of two numbers has no problem after its fix", () => {
  const { fix, found } = only(contract(sale("string"), "1.0"));
  assert.equal(found, "1.0");
  assert.deepEqual(problemsOf(contract(sale("string"), fix.replace("Write ", ""))), []);
});

for (const [given, type] of [["integer", "decimal"], ["date", "string"]] as const) {
  test(`the type ${given} has no problem after its fix, which adds the rule of the example`, () => {
    const { fix, example } = only(contract(definition("size", `    type: ${given}\n    rules: none\n`)));
    assert.ok(fix.startsWith(`Write ${type} in place of ${given}, and add the rule `), fix);
    assert.deepEqual(problemsOf(contract(definition("size", `    type: ${type}\n${indented(example)}`))), []);
  });

  test(`a property of the type ${given} has no problem after its fix, which declares the definition of the example`, () => {
    const { fix, example } = only(contract(sale(given)));
    assert.ok(fix.startsWith(`Declare a definition with type: ${type} and the rule `), fix);
    assert.deepEqual(problemsOf(contract(definition("size", indented(example)) + sale("urn:acme:shop:definition:size"))), []);
  });
}

test("choices under values have no problem after their fix, which lists them in the rule of the example", () => {
  const { fix, example } = only(contract(definition("size", "    type: enum\n    values: [small, large]\n    rules: none\n")));
  assert.equal(fix, "Write type: string in place of type: enum. Remove values, and list the choices in the rule one-of-choices");
  assert.deepEqual(problemsOf(contract(definition("size", `    type: string\n${indented(example)}`))), []);
});

test("a rule text that is nearly the URN of a rule has no problem after its fix", () => {
  const { example } = only(contract(definition("size", `    type: string\n    rules:\n      - ${CORE}:rule:at-most-character\n`)));
  assert.deepEqual(problemsOf(contract(definition("size", `    type: string\n${indented(example)}`))), []);
});
