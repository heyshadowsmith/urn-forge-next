import assert from "node:assert/strict";
import { test } from "node:test";
import { modelSnapshotFile, snapshotModels } from "../shell/snapshots.ts";
import { changedSnapshotSections, MODEL_SECTIONS, modelSnapshotOf } from "./compare-snapshots.ts";
import { coreModel } from "./normalize.ts";

test("the snapshot sections of a model are all six sections that its contract can have", () => {
  assert.deepEqual(MODEL_SECTIONS, ["contract", "uses", "definitions", "rules", "operations", "lifecycles"]);
});

test("each snapshot file is named for the model that it holds", () => {
  assert.match(modelSnapshotFile("urn-smith/core").pathname, /\/snapshots\/urn-smith\/core\.model\.json$/u);
});

test("the core, contract-checking, scenario-checking, command-line and the examples have a model snapshot, and each model matches its snapshot", () => {
  assert.deepEqual(
    snapshotModels().map(({ name }) => name),
    ["urn-smith/core", "urn-smith/contract-checking", "urn-smith/scenario-checking", "urn-smith/command-line", "examples/account-management", "examples/invoice-management", "examples/shipment-management"],
  );
  assert.deepEqual(changedSnapshotSections(snapshotModels()), []);
});

test("the snapshot comparison takes no folder of other contracts, so it locks only the tool's contracts and the examples", () => {
  assert.equal(snapshotModels.length, 0);
});

test("a changed operation in a scratch copy of the core model fails the snapshot comparison at operations", () => {
  const core = coreModel();
  const snapshot = modelSnapshotOf(core);
  const changed = structuredClone(core);
  changed.operations["sha256"]!.description = "Changed.";
  assert.deepEqual(changedSnapshotSections([{ name: "urn-smith/core", current: modelSnapshotOf(changed), snapshot }]), ["urn-smith/core: the section operations differs from its snapshot"]);
  changed.contract.version = "0.2.0";
  assert.deepEqual(changedSnapshotSections([{ name: "urn-smith/core", current: modelSnapshotOf(changed), snapshot }]), [
    "urn-smith/core: the section contract differs from its snapshot",
    "urn-smith/core: the section operations differs from its snapshot",
  ]);
});

test("a model with no snapshot fails the snapshot comparison", () => {
  assert.deepEqual(changedSnapshotSections([{ name: "urn-smith/core", current: modelSnapshotOf(coreModel()) }]), ["urn-smith/core has no snapshot"]);
});

test("a snapshot writes each decimal as a tagged string", () => {
  assert.match(modelSnapshotOf(coreModel()), /"decimal": "0"/u);
});
