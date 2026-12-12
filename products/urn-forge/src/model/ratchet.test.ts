import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson } from "./json.ts";
import { ratchetSections } from "./ratchet.ts";

const saved = canonicalJson({ contract: { domain: "billing" }, operations: { total: 1 } });

test("a model whose sections match its snapshot passes the ratchet, whatever the key order of the text", () => {
  assert.deepEqual(ratchetSections([{ name: "acme", current: '{"operations":{"total":1},"contract":{"domain":"billing"}}', snapshot: saved }]), []);
});

test("the ratchet names each locked section that differs from the snapshot, in the order of the model", () => {
  const current = canonicalJson({ contract: { domain: "invoicing" }, operations: { total: 2 } });
  assert.deepEqual(ratchetSections([{ name: "acme", current, snapshot: saved }]), ["acme: the locked section contract differs from its snapshot", "acme: the locked section operations differs from its snapshot"]);
});

test("a section that the snapshot does not hold differs from it", () => {
  const current = canonicalJson({ contract: { domain: "billing" }, operations: { total: 1 }, rules: {} });
  assert.deepEqual(ratchetSections([{ name: "acme", current, snapshot: saved }]), ["acme: the locked section rules differs from its snapshot"]);
});

test("a model with no snapshot fails the ratchet once, and a snapshot keeps large integers exact", () => {
  assert.deepEqual(ratchetSections([{ name: "acme", current: saved }]), ["acme has no snapshot"]);
  const big = canonicalJson({ operations: { bound: 12345678901234567890n } });
  assert.deepEqual(ratchetSections([{ name: "acme", current: canonicalJson({ operations: { bound: 12345678901234567891n } }), snapshot: big }]), ["acme: the locked section operations differs from its snapshot"]);
});
