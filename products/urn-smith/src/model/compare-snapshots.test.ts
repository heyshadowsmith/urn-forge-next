import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson } from "./json.ts";
import { changedSnapshotSections } from "./compare-snapshots.ts";

const saved = canonicalJson({ contract: { domain: "billing" }, operations: { total: 1 } });

test("a model whose sections match its snapshot passes the snapshot comparison, whatever the key order of the text", () => {
  assert.deepEqual(changedSnapshotSections([{ name: "acme", current: '{"operations":{"total":1},"contract":{"domain":"billing"}}', snapshot: saved }]), []);
});

test("the snapshot comparison names each section that differs from the snapshot, in the order of the model", () => {
  const current = canonicalJson({ contract: { domain: "invoicing" }, operations: { total: 2 } });
  assert.deepEqual(changedSnapshotSections([{ name: "acme", current, snapshot: saved }]), ["acme: the section contract differs from its snapshot", "acme: the section operations differs from its snapshot"]);
});

test("a section that the snapshot does not hold differs from it", () => {
  const current = canonicalJson({ contract: { domain: "billing" }, operations: { total: 1 }, rules: {} });
  assert.deepEqual(changedSnapshotSections([{ name: "acme", current, snapshot: saved }]), ["acme: the section rules differs from its snapshot"]);
});

test("a model with no snapshot fails the snapshot comparison once, and a snapshot keeps large integers exact", () => {
  assert.deepEqual(changedSnapshotSections([{ name: "acme", current: saved }]), ["acme has no snapshot"]);
  const big = canonicalJson({ operations: { bound: 12345678901234567890n } });
  assert.deepEqual(changedSnapshotSections([{ name: "acme", current: canonicalJson({ operations: { bound: 12345678901234567891n } }), snapshot: big }]), ["acme: the section operations differs from its snapshot"]);
});

test("a section that the snapshot holds and the model has lost differs from it", () => {
  const snapshot = canonicalJson({ contract: { domain: "billing" }, lifecycles: { order: {} }, operations: { total: 1 } });
  assert.deepEqual(changedSnapshotSections([{ name: "acme", current: saved, snapshot }]), ["acme: the section lifecycles differs from its snapshot"]);
});
