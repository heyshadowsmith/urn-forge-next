import assert from "node:assert/strict";
import { test } from "node:test";
import { readContract } from "../load/read.ts";
import { normalize } from "./normalize.ts";
import { LOCKED, ratchet, snapshotOf } from "./ratchet.ts";
import { ratchetedContracts, ratchetedNames } from "./snapshots.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const model = (name: string) => normalize(readContract(new URL(`${name}.domain-contract.yaml`, contracts)));

test("the ratcheted contracts are the three examples and every urnforge contract", () => {
  assert.deepEqual(ratchetedNames(), ["account", "invoice", "shipment", "urnforge/parser"]);
});

test("every ratcheted contract has a snapshot, and its locked sections match it", () => {
  assert.deepEqual(ratchet(ratchetedContracts()), []);
});

test("the locked sections are the header, the shape and the invariants", () => {
  assert.deepEqual(LOCKED, ["header", "shape", "invariants"]);
});

test("a changed invariant in a scratch copy fails the ratchet at its section", () => {
  const invoice = model("invoice");
  const snapshot = snapshotOf(invoice);
  const changed = structuredClone(invoice);
  changed.invariants[0]!.expression.source = `${changed.invariants[0]!.expression.source} && true`;
  assert.deepEqual(ratchet([{ name: "invoice", model: changed, snapshot }]), ["invoice: the locked section invariants differs from its snapshot"]);
  changed.header.meta.summary = "Changed.";
  assert.deepEqual(ratchet([{ name: "invoice", model: changed, snapshot }]), [
    "invoice: the locked section header differs from its snapshot",
    "invoice: the locked section invariants differs from its snapshot",
  ]);
  assert.deepEqual(ratchet([{ name: "invoice", model: invoice, snapshot }]), []);
});

test("a ratcheted contract with no snapshot fails the ratchet", () => {
  assert.deepEqual(ratchet([{ name: "urnforge/ratchet", model: model("account") }]), ["urnforge/ratchet has no snapshot"]);
});

test("a snapshot keeps large integers exact", () => {
  const account = model("account");
  const big = structuredClone(account);
  big.invariants[0]!.cases = [{ record: { count: 12345678901234567890n }, holds: true }];
  const snapshot = snapshotOf(big);
  assert.match(snapshot, /12345678901234567890/);
  assert.deepEqual(ratchet([{ name: "account", model: big, snapshot }]), []);
  big.invariants[0]!.cases = [{ record: { count: 12345678901234567891n }, holds: true }];
  assert.deepEqual(ratchet([{ name: "account", model: big, snapshot }]), ["account: the locked section invariants differs from its snapshot"]);
});
