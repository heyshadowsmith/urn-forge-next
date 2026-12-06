import assert from "node:assert/strict";
import { test } from "node:test";
import { readContract } from "../load/read.ts";
import { checkSchema } from "./check.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const example = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, contracts));

test("the three example contracts match the meta-schema", () => {
  for (const name of ["account", "invoice", "shipment"]) assert.deepEqual(checkSchema(example(name)), [], name);
});

test("a shape field with no meta.domainIntent fails with its path", () => {
  const contract = structuredClone(example("account"));
  const shape = contract.shape as Record<string, { meta: Record<string, unknown> }>;
  const [field] = Object.keys(shape);
  delete shape[field].meta.domainIntent;
  const findings = checkSchema(contract);
  assert.ok(findings.some((finding) => finding.path === `/shape/${field}/meta/domainIntent`), JSON.stringify(findings));
});

test("a large integer is checked by its value", () => {
  const contract = structuredClone(example("invoice"));
  const shape = contract.shape as Record<string, { minimum?: unknown }>;
  shape.subtotalCents.minimum = 12345678901234567890n;
  assert.deepEqual(checkSchema(contract), []);
});
