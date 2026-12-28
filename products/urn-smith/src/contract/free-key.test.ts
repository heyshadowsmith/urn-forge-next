import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./check-set.ts";

const FREE_KEY = "urn:urn-smith:contract-checking:rule:free-key: Must not hold constructor, prototype or __proto__";
const FREE_NAME = FREE_KEY.replace(": Must", (found) => `: Key "NAME"${found}`);
const about = { description: "A part of the lab", intent: "Gives the test a part" };

const required = (name: string) => [{ "urn:urn-smith:core:rule:required-properties": { properties: [name] } }];

const lab = (names: { namespace?: string; domain?: string; property?: string; variant?: string; output?: string; operation?: string; definition?: string }): string => {
  const { namespace = "acme", domain = "lab", property = "label", variant = "one", output = "result", operation = "measure", definition = "box" } = names;
  const own = `urn:${namespace}:${domain}:definition`;
  return stringify({
    contract: { namespace, domain, version: "1.0.0", description: "The lab of a customer", intent: "Gives the test a contract" },
    uses: { "urn:urn-smith:core": "0.1.0" },
    definitions: {
      [definition]: { ...about, type: "object", "type-parameters": "none", properties: { [property]: "string" }, rules: required(property) },
      pair: { ...about, type: "object", "type-parameters": "none", properties: { left: "string" }, rules: required("left") },
      either: { ...about, type: "union", "type-parameters": "none", variants: { [variant]: `${own}:pair`, other: `${own}:pair` }, rules: "none" },
    },
    rules: "none",
    operations: {
      [operation]: { ...about, "type-parameters": "none", input: `${own}:${definition}`, outputs: [{ [output]: { value: "string", rules: "none", when: "always" } }], rules: "none" },
    },
  });
};

const found = (names: Parameters<typeof lab>[0]): string[] => checkContractFile(`${names.domain ?? "lab"}.contract.yaml`, lab(names)).map(({ path, rule, message }) => `${path} ${rule}: ${message}`);

test("check contract gives free-key for each name that is or holds a name of every object", () => {
  for (const name of ["constructor", "prototype", "prototype-lab"]) {
    assert.deepEqual(found({ namespace: name }), [`/contract/namespace ${FREE_KEY}`]);
    assert.deepEqual(found({ domain: name }), [`/contract/domain ${FREE_KEY}`]);
    assert.deepEqual(found({ property: name }), [`/definitions/box/properties/${name} ${FREE_NAME.replace("NAME", name)}`]);
    assert.deepEqual(found({ variant: name }), [`/definitions/either/variants/${name} ${FREE_NAME.replace("NAME", name)}`]);
    assert.deepEqual(found({ output: name }), [`/operations/measure/outputs/0/${name} ${FREE_NAME.replace("NAME", name)}`]);
    assert.deepEqual(found({ operation: name }), [`/operations/${name} ${FREE_NAME.replace("NAME", name)}`]);
  }
});

test("a name that is near one of these names passes, and so does a definition that holds one", () => {
  assert.deepEqual(found({ namespace: "proto", domain: "construct", property: "proto-type", operation: "construct" }), []);
  assert.deepEqual(found({ definition: "prototype-box" }), []);
});

test("check contract gives free-key for each choice of one-of-choices that holds a name of every object", () => {
  const withChoices = (choices: (string | number)[], type: string): string =>
    stringify({
      contract: { namespace: "acme", domain: "lab", version: "1.0.0", description: "The lab of a customer", intent: "Gives the test a contract" },
      uses: { "urn:urn-smith:core": "0.1.0" },
      definitions: { color: { ...about, type, "type-parameters": "none", rules: [{ "urn:urn-smith:core:rule:one-of-choices": { choices } }] } },
      rules: "none",
      operations: "none",
    });
  const problems = (choices: (string | number)[], type = "string"): string[] => checkContractFile("lab.contract.yaml", withChoices(choices, type)).map(({ path, rule, message }) => `${path} ${rule}: ${message}`);
  assert.deepEqual(problems(["red", "constructors"]), [`/definitions/color/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/1 ${FREE_KEY}`]);
  assert.deepEqual(problems(["red", "blue"]), []);
  assert.deepEqual(problems([1, 2], "decimal"), []);
});
