import assert from "node:assert/strict";
import { test } from "node:test";
import { readContract } from "../load/read.ts";
import { checkSchema } from "./check.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const example = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, contracts));
const fixture = (name: string) => readContract(new URL(`../../fixtures/schema/${name}.domain-contract.yaml`, import.meta.url));

test("the three example contracts match the meta-schema", () => {
  for (const name of ["account", "invoice", "shipment"]) assert.deepEqual(checkSchema(example(name)), [], name);
});

test("a shape field with no meta.domain-intent fails with its path", () => {
  const contract = structuredClone(example("account"));
  const shape = contract.shape as Record<string, { meta: Record<string, unknown> }>;
  const [field] = Object.keys(shape);
  delete shape[field].meta["domain-intent"];
  const findings = checkSchema(contract);
  assert.ok(findings.some((finding) => finding.path === `/shape/${field}/meta/domain-intent`), JSON.stringify(findings));
});

test("a large integer is checked by its value", () => {
  const contract = structuredClone(example("invoice"));
  const shape = contract.shape as Record<string, { minimum?: unknown }>;
  shape["subtotal-cents"].minimum = 12345678901234567890n;
  assert.deepEqual(checkSchema(contract), []);
});

test("a name in an old spelling fails at its path", () => {
  const cases = [
    { fixture: "old-event-name", path: "/reactions/emits/0/event" },
    { fixture: "camel-case-field", path: "/shape" },
    { fixture: "uppercase-state", path: "/lifecycle/initial" },
    { fixture: "camel-case-key", path: "/meta/domainIntent" },
  ];
  for (const expected of cases) {
    const findings = checkSchema(fixture(expected.fixture));
    assert.ok(findings.some((finding) => finding.path === expected.path), `${expected.fixture}: ${JSON.stringify(findings)}`);
  }
});
