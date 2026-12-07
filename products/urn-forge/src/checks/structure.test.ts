import assert from "node:assert/strict";
import { test } from "node:test";
import type { Contract } from "../load/parse.ts";
import { readContract } from "../load/read.ts";
import { checkSchema } from "../schema/check.ts";
import { checkStructure } from "./structure.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const fixtures = new URL("../../fixtures/referential/", import.meta.url);
const fixture = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, fixtures));
const checksOf = (contract: Contract) => [...new Set(checkStructure(contract).map((finding) => finding.check))];

test("the three example contracts pass checks 1 to 4", () => {
  for (const name of ["account", "invoice", "shipment"]) {
    assert.deepEqual(checkStructure(readContract(new URL(`${name}.domain-contract.yaml`, contracts))), [], name);
  }
});

test("the valid base of the fixtures passes the meta-schema and checks 1 to 4", () => {
  assert.deepEqual(checkSchema(fixture("valid")), []);
  assert.deepEqual(checkStructure(fixture("valid")), []);
});

test("each failing fixture matches the meta-schema and is rejected with its check number", () => {
  for (const [check, name] of [
    [1, "unique-rule-ids"],
    [2, "guards-name-preconditions"],
    [3, "unique-commands"],
    [4, "lifecycle"],
  ] as const) {
    const contract = fixture(name);
    assert.deepEqual(checkSchema(contract), [], name);
    assert.deepEqual(checksOf(contract), [check], name);
  }
});

interface Base {
  shape: { status: { enum?: string[] } };
  lifecycle: { initial: string; terminal: string[] };
  transitions: { from: string | string[]; to: string; command: string; guards: string[] }[];
}

const lifecycleWith = (change: (contract: Base) => void): Contract => {
  const contract = structuredClone(fixture("valid"));
  change(contract as unknown as Base);
  return contract;
};

test("check 4 covers every lifecycle rule", () => {
  const cases: [string, Contract, string][] = [
    ["state field", lifecycleWith((c) => delete c.shape.status.enum), "/lifecycle/state-field"],
    ["initial", lifecycleWith((c) => (c.lifecycle.initial = "LOST")), "/lifecycle/initial"],
    ["terminal", lifecycleWith((c) => (c.lifecycle.terminal = ["LOST"])), "/lifecycle/terminal/0"],
    ["from", lifecycleWith((c) => (c.transitions[0].from = ["NEW", "LOST"])), "/transitions/0/from/1"],
    ["to", lifecycleWith((c) => (c.transitions[0].to = "LOST")), "/transitions/0/to"],
    ["terminal exit", lifecycleWith((c) => c.transitions.push({ ...c.transitions[0], from: "DONE", to: "NEW", command: "Reopen", guards: [] })), "/transitions/1/from"],
  ];
  for (const [rule, contract, path] of cases) {
    const findings = checkStructure(contract);
    assert.ok(findings.some((finding) => finding.check === 4 && finding.path === path), `${rule}: ${JSON.stringify(findings)}`);
    assert.deepEqual(checksOf(contract), [4], rule);
  }
});
