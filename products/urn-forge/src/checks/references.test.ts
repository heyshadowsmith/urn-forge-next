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

test("the three example contracts and the valid base pass checks 5 to 8", () => {
  for (const name of ["account", "invoice", "shipment"]) {
    assert.deepEqual(checkReferences(readContract(new URL(`${name}.domain-contract.yaml`, contracts))), [], name);
  }
  assert.deepEqual(checkReferences(fixture("valid")), []);
});

test("each failing fixture matches the meta-schema and is rejected with its check number", () => {
  for (const [check, name] of [
    [5, "derivation-inputs"],
    [6, "emitted-events"],
    [7, "subscriptions"],
    [8, "permanent-names"],
  ] as const) {
    const contract = fixture(name);
    assert.deepEqual(checkSchema(contract), [], name);
    assert.deepEqual(checkStructure(contract), [], name);
    assert.deepEqual(checksOf(contract), [check], name);
  }
});

interface Parts {
  shape: { status: { enum: string[] } };
  invariants: { id: string }[];
  preconditions: { id: string }[];
  transitions: { command: string }[];
  derivations: { inputs: (string | { name: string; type: string })[] }[];
  reactions: {
    emits: { event: string; trigger: { command: string }; payload: string[] }[];
    subscribes: { action: string }[];
  };
}

const changed = (name: string, change: (contract: Parts) => void): Contract => {
  const contract = structuredClone(fixture(name));
  change(contract as unknown as Parts);
  return contract;
};

test("checks 5 to 7 cover each of their rules", () => {
  const cases: [string, Contract, number, string][] = [
    ["transient input shadows a field", changed("permanent-names", (c) => (c.derivations[0].inputs = [{ name: "status", type: "string" }])), 5, "/derivations/0/inputs/0/name"],
    ["trigger names no command", changed("emitted-events", (c) => (c.reactions.emits[0].trigger.command = "start")), 6, "/reactions/emits/0/trigger/command"],
    ["payload names no field", changed("emitted-events", (c) => (c.reactions.emits[0].payload = ["status", "colour"])), 6, "/reactions/emits/0/payload/1"],
    ["action names no command", changed("subscriptions", (c) => (c.reactions.subscribes[0].action = "start")), 7, "/reactions/subscribes/0/action"],
  ];
  for (const [rule, contract, check, path] of cases) {
    const findings = checkReferences(contract);
    assert.ok(findings.some((finding) => finding.check === check && finding.path === path), `${rule}: ${JSON.stringify(findings)}`);
  }
});

test("check 8 names the permanent name that repeats", () => {
  assert.deepEqual(checkReferences(fixture("permanent-names")), [
    { check: 8, path: "/derivations/1/name", message: "urn:domain:demo:widget:derivation:label is the permanent name of more than one element" },
  ]);
});

test("check 8 covers each kind of element that can repeat", () => {
  const cases: [string, Contract, string][] = [
    ["state", changed("valid", (c) => c.shape.status.enum.push("new")), "/shape/status/enum/2"],
    ["invariant", changed("valid", (c) => c.invariants.push({ ...c.invariants[0] })), "/invariants/1/id"],
    ["precondition", changed("valid", (c) => c.preconditions.push({ ...c.preconditions[0] })), "/preconditions/1/id"],
    ["transition", changed("valid", (c) => c.transitions.push({ ...c.transitions[0] })), "/transitions/1/command"],
    ["event", changed("emitted-events", (c) => c.reactions.emits.push({ ...c.reactions.emits[0] })), "/reactions/emits/1/event"],
    ["subscription", changed("subscriptions", (c) => c.reactions.subscribes.push({ ...c.reactions.subscribes[0] })), "/reactions/subscribes/1/action"],
  ];
  for (const [kind, contract, path] of cases) {
    const findings = checkReferences(contract);
    assert.ok(findings.some((finding) => finding.check === 8 && finding.path === path), `${kind}: ${JSON.stringify(findings)}`);
  }
});

test("check 8 tells a nested field from a top-level field of the same name", () => {
  const contract = changed("valid", (c) => {
    const shape = c.shape as unknown as Record<string, unknown>;
    const meta = { summary: "A part.", "domain-intent": "Holds a part." };
    shape.parts = { type: "array", items: { type: "object", properties: { status: { type: "string", meta } } }, meta };
  });
  assert.deepEqual(checkReferences(contract), []);
});
