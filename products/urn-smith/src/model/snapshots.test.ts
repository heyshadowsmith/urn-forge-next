import assert from "node:assert/strict";
import { test } from "node:test";
import { ratchetSections } from "./ratchet.ts";
import { coreModel, MODEL_SECTIONS, modelSnapshotFile, modelSnapshotOf, ratchetedModels } from "./snapshots.ts";

test("the locked sections of a model are all five sections of its contract", () => {
  assert.deepEqual(MODEL_SECTIONS, ["contract", "uses", "definitions", "rules", "operations"]);
});

test("each snapshot file is named for the model that it holds", () => {
  assert.match(modelSnapshotFile("domain/core").pathname, /\/snapshots\/domain\/core\.model\.json$/u);
});

test("the core, contract-checking, scenario-checking and the examples are ratcheted, and each model matches its snapshot", () => {
  assert.deepEqual(
    ratchetedModels().map(({ name }) => name),
    ["domain/core", "domain/contract-checking", "domain/scenario-checking", "examples/account-management", "examples/invoice-management", "examples/shipment-management"],
  );
  assert.deepEqual(ratchetSections(ratchetedModels()), []);
});

test("the ratchet takes no folder of other contracts, so it locks only the tool's contracts and the examples", () => {
  assert.equal(ratchetedModels.length, 0);
});

test("a changed body in a scratch copy of the core model fails the ratchet at operations", () => {
  const core = coreModel();
  const snapshot = modelSnapshotOf(core);
  const changed = structuredClone(core);
  changed.operations["sum"]!.description = "Changed.";
  assert.deepEqual(ratchetSections([{ name: "domain/core", current: modelSnapshotOf(changed), snapshot }]), ["domain/core: the locked section operations differs from its snapshot"]);
  changed.contract.version = "0.2.0";
  assert.deepEqual(ratchetSections([{ name: "domain/core", current: modelSnapshotOf(changed), snapshot }]), [
    "domain/core: the locked section contract differs from its snapshot",
    "domain/core: the locked section operations differs from its snapshot",
  ]);
});

test("a ratcheted model with no snapshot fails the ratchet", () => {
  assert.deepEqual(ratchetSections([{ name: "domain/core", current: modelSnapshotOf(coreModel()) }]), ["domain/core has no snapshot"]);
});

test("a snapshot writes each decimal as a tagged string", () => {
  assert.match(modelSnapshotOf(coreModel()), /"decimal": "0"/u);
});
