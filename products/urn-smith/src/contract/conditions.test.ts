import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFiles } from "./check-set.ts";

const CORE = "urn:urn-smith:core";
const OWN = "urn:acme:billing";
const RULE = "urn:urn-smith:contract-checking:rule:";
const about = { description: "A part of the test", intent: "Gives the test a part to name" };
const object = (properties: Record<string, unknown>, parameters: unknown = "none") => ({
  ...about,
  type: "object",
  "type-parameters": parameters,
  properties,
  rules: [{ [`${CORE}:rule:required-properties`]: { properties: Object.keys(properties) } }],
});
const result = (value: unknown) => [{ result: { value, rules: "none", when: "always" } }];
const operation = (input: unknown, outputs: unknown, parameters: unknown = "none") => ({ ...about, "type-parameters": parameters, input, outputs, rules: "none" });
const guarded = (when: unknown) => [{ refused: { value: "none", rules: "none", when } }, { paid: { value: "none", rules: "none", when: "otherwise" } }];
const INVOICE = `${OWN}:definition:invoice`;
const boxOf = (t: unknown) => ({ [`${OWN}:definition:box`]: { t } });

const file = (domain: string, operations: Record<string, unknown>, uses: Record<string, string> = {}) => ({
  name: `${domain}.contract.yaml`,
  text: stringify({
    contract: { namespace: "acme", domain, version: "1.0.0", ...about },
    uses: { [CORE]: "0.1.0", ...uses },
    definitions: {
      invoice: object({ amount: "decimal" }),
      "small-invoice": { ...about, type: `urn:acme:${domain}:definition:invoice`, "type-parameters": "none", rules: "none" },
      order: object({ amount: "decimal" }),
      answer: { ...about, type: "boolean", "type-parameters": "none", rules: "none" },
      box: object({ item: "t" }, { t: "any" }),
    },
    rules: "none",
    operations,
  }, { aliasDuplicateObjects: false }),
});

const found = (operations: Record<string, unknown>, others: ReturnType<typeof file>[] = [], uses: Record<string, string> = {}): string[] =>
  (checkContractFiles([file("billing", operations, uses), ...others])["billing.contract.yaml"] ?? []).map(({ path, rule }) => `${path} ${rule.replace(RULE, "")}`);

const AT = "/operations/pay/outputs/0/refused/when";
const pay = operation(INVOICE, guarded(`${OWN}:operation:is-refused`));

test("a condition is an operation with the same input and one boolean output", () => {
  assert.deepEqual(found({ pay, "is-refused": operation(INVOICE, result("boolean")) }), []);
  assert.deepEqual(found({ pay, "is-refused": operation(INVOICE, result(`${OWN}:definition:answer`)) }), []);
});

test("a condition with another input is refused at the guard, with what to do", () => {
  assert.deepEqual(found({ pay, "is-refused": operation(`${OWN}:definition:order`, result("boolean")) }), [`${AT} condition-fits-operation`]);
  assert.deepEqual(found({ pay, "is-refused": operation(`${OWN}:definition:small-invoice`, result("boolean")) }), [`${AT} condition-fits-operation`]);
  const [problem] = checkContractFiles([file("billing", { pay, "is-refused": operation("decimal", result("boolean")) })])["billing.contract.yaml"] ?? [];
  assert.deepEqual([problem?.message, problem?.fix], ["Must name an operation that takes the same input and gives one boolean", "Declare an operation with the input of pay whose only output is a boolean, and write its URN here"]);
});

test("a condition that does not give one boolean is refused", () => {
  for (const outputs of [result("decimal"), result("none"), guarded(`${OWN}:operation:other`)]) {
    assert.deepEqual(found({ pay, "is-refused": operation(INVOICE, outputs), other: operation(INVOICE, result("boolean")) }), [`${AT} condition-fits-operation`]);
  }
});

test("a condition that names no operation is refused as each other reference is", () => {
  assert.deepEqual(found({ pay }), [`${AT} known-part`]);
  assert.deepEqual(found({ pay: operation(INVOICE, guarded(INVOICE)) }), [`${AT} right-section`]);
  assert.deepEqual(found({ pay: operation(INVOICE, guarded("urn:acme:other:operation:is-refused")) }), [`${AT} listed-contract`]);
});

test("a guard that holds logic, or a word that is no guard, is refused", () => {
  const logic = { [`${CORE}:operation:more-than-bound-check`]: { value: { path: "input.amount" }, bound: { decimal: 0 } } };
  assert.deepEqual(found({ pay: operation(INVOICE, guarded(logic)) }), [`${AT} urn:urn-smith:core:rule:value-fits-type`]);
  assert.deepEqual(found({ pay: operation(INVOICE, guarded("never")) }), [`${AT} urn:urn-smith:core:rule:matches-pattern`]);
  const declare = "Declare an operation with the input of pay and one output, a boolean, then write its URN here";
  const move = "Move the logic to an operation that takes the same input and gives one boolean, and write the URN of that operation here";
  for (const [when, message, fix] of [[logic, "Must be always, otherwise or the URN of an operation", move], ["never", "Must be always, otherwise or the URN of an operation that exists", declare]] as const) {
    const [problem] = checkContractFiles([file("billing", { pay: operation(INVOICE, guarded(when)) })])["billing.contract.yaml"] ?? [];
    assert.deepEqual([problem?.message, problem?.fix], [message, fix]);
  }
});

test("a condition fits a generic operation when both have the same type arguments", () => {
  const input = boxOf("t");
  const first = operation(input, guarded(`${OWN}:operation:is-empty`), { t: "any" });
  assert.deepEqual(found({ first, "is-empty": operation(boxOf("item"), result("boolean"), { item: "any" }) }), []);
  assert.deepEqual(found({ first, "is-empty": operation(boxOf("decimal"), result("boolean")) }), ["/operations/first/outputs/0/refused/when condition-fits-operation"]);
  assert.deepEqual(found({ first: operation(boxOf("decimal"), guarded(`${OWN}:operation:is-empty`)), "is-empty": operation(boxOf("item"), result("boolean"), { item: "any" }) }), []);
  assert.deepEqual(found({ first: operation(boxOf("decimal"), guarded(`${OWN}:operation:is-empty`)), "is-empty": operation(boxOf("item"), result("boolean"), { item: ["string"] }) }), ["/operations/first/outputs/0/refused/when condition-fits-operation"]);
});

test("a condition can come from a contract in uses", () => {
  const shared = file("shared", { "is-refused": operation("urn:acme:shared:definition:invoice", result("boolean")) });
  const uses = { "urn:acme:shared": "1.0.0" };
  assert.deepEqual(found({ pay: operation("urn:acme:shared:definition:invoice", guarded("urn:acme:shared:operation:is-refused")) }, [shared], uses), []);
});

test("an operation that is its own condition is on a cycle", () => {
  assert.deepEqual(found({ pay: operation(INVOICE, guarded(`${OWN}:operation:pay`)) }), ["/operations/pay acyclic-parts", `${AT} condition-fits-operation`]);
});
