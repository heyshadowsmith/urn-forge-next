import assert from "node:assert/strict";
import { test } from "node:test";
import type { Contract } from "../load/parse.ts";
import { readContract } from "../load/read.ts";
import { checkSchema } from "../schema/check.ts";
import { checkReferences } from "./references.ts";
import { checkStructure } from "./structure.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const fixtures = new URL("../../fixtures/referential/", import.meta.url);
const fixture = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, fixtures));
const checksOf = (contract: Contract) => [...new Set(checkReferences(contract).map((finding) => finding.check))];

test("the three example contracts and the valid base pass checks 5 and 6", () => {
  for (const name of ["account", "invoice", "shipment"]) {
    assert.deepEqual(checkReferences(readContract(new URL(`${name}.domain-contract.yaml`, contracts))), [], name);
  }
  assert.deepEqual(checkReferences(fixture("valid")), []);
});

test("each failing fixture matches the meta-schema and is rejected with its check number", () => {
  for (const [check, name] of [
    [5, "derivation-inputs"],
    [6, "emitted-events"],
  ] as const) {
    const contract = fixture(name);
    assert.deepEqual(checkSchema(contract), [], name);
    assert.deepEqual(checkStructure(contract), [], name);
    assert.deepEqual(checksOf(contract), [check], name);
  }
});

interface Parts {
  derivations: { inputs: (string | { name: string; type: string })[] }[];
  reactions: { emits: { trigger: { command: string }; payload: string[] }[] };
}

const changed = (name: string, change: (contract: Parts) => void): Contract => {
  const contract = structuredClone(fixture(name));
  change(contract as unknown as Parts);
  return contract;
};

test("checks 5 and 6 cover each of their rules", () => {
  const cases: [string, Contract, number, string][] = [
    ["transient input shadows a field", changed("derivation-inputs", (c) => (c.derivations[0].inputs = [{ name: "status", type: "string" }])), 5, "/derivations/0/inputs/0/name"],
    ["trigger names no command", changed("emitted-events", (c) => (c.reactions.emits[0].trigger.command = "start")), 6, "/reactions/emits/0/trigger/command"],
    ["payload names no field", changed("emitted-events", (c) => (c.reactions.emits[0].payload = ["status", "colour"])), 6, "/reactions/emits/0/payload/1"],
  ];
  for (const [rule, contract, check, path] of cases) {
    const findings = checkReferences(contract);
    assert.ok(findings.some((finding) => finding.check === check && finding.path === path), `${rule}: ${JSON.stringify(findings)}`);
  }
});
