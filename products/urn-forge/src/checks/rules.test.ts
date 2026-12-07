import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readContract } from "../load/read.ts";
import { checkSchema } from "../schema/check.ts";
import { validate } from "../validate.ts";
import { checkReferences } from "./references.ts";
import { checkRules } from "./rules.ts";
import { checkStructure } from "./structure.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const fixtures = new URL("../../fixtures/referential/", import.meta.url);
const fixture = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, fixtures));

test("the example contracts and the valid base pass checks 9 and 10", () => {
  for (const name of ["account", "invoice", "shipment", "urnforge/parser"]) {
    assert.deepEqual(checkRules(readContract(new URL(`${name}.domain-contract.yaml`, contracts))), [], name);
  }
  assert.deepEqual(checkRules(fixture("valid")), []);
});

test("each failing fixture passes checks 1 to 8 and is rejected at its invariant with its check number", () => {
  for (const [name, check, path, message] of [
    ["unknown-path", 9, "/invariants/0/expression", "inv-01 is not sound: widget has no field colour"],
    ["type-mismatch", 9, "/invariants/0/expression", "inv-01 is not sound: === and !== compare string with integer"],
    ["non-boolean-result", 9, "/invariants/0/expression", "inv-01 is not sound: the result is string, not boolean"],
    ["wrong-case", 10, "/invariants/0/cases/1/holds", "inv-01 case 2 states holds: true, but the rule gives false"],
  ] as const) {
    const contract = fixture(name);
    assert.deepEqual([...checkSchema(contract), ...checkStructure(contract), ...checkReferences(contract)], [], name);
    assert.deepEqual(checkRules(contract), [{ check, path, message }], name);
  }
});

test("an invariant that does not parse is not sound, and its cases do not run", () => {
  const contract = structuredClone(fixture("wrong-case")) as { invariants: { expression: string }[] };
  contract.invariants[0]!.expression = "widget.status !==";
  assert.deepEqual(checkRules(contract), [{ check: 9, path: "/invariants/0/expression", message: "inv-01 is not sound: it does not parse at 17: expected a value, found the end of the expression" }]);
});

test("validate runs checks 9 and 10", () => {
  const file = fileURLToPath(new URL("wrong-case.domain-contract.yaml", fixtures));
  assert.deepEqual(
    validate(file, readFileSync(file, "utf8")).map((finding) => `${finding.path} ${finding.rule}`),
    ["/invariants/0/cases/1/holds check 10"],
  );
});
