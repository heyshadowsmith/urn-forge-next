import assert from "node:assert/strict";
import { test } from "node:test";
import { parseContract } from "../load/parse.ts";
import { readContract } from "../load/read.ts";
import { canonicalJson } from "./json.ts";
import { normalize } from "./normalize.ts";

const contracts = new URL("../../contracts/", import.meta.url);
const NAMES = ["account", "invoice", "shipment", "urnforge/parser"];
const read = (name: string) => readContract(new URL(`${name}.domain-contract.yaml`, contracts));

const reversed = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(reversed);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).reverse().map(([key, inner]) => [key, reversed(inner)]));
};

test("normalizing each contract twice gives byte-identical JSON, whatever the key order of the contract", () => {
  for (const name of NAMES) {
    const first = canonicalJson(normalize(read(name)));
    assert.equal(canonicalJson(normalize(read(name))), first, name);
    assert.equal(canonicalJson(normalize(reversed(read(name)) as ReturnType<typeof read>)), first, name);
  }
});

test("a YAML and a JSON copy of one contract give the same IR", () => {
  for (const name of NAMES) {
    const yaml = read(name);
    const json = parseContract(`${name}.domain-contract.json`, canonicalJson(yaml));
    assert.equal(canonicalJson(normalize(json)), canonicalJson(normalize(yaml)), name);
  }
});

test("the IR holds the header, the shape sorted by name, the invariants and the derivations, each element with its permanent URN", () => {
  const model = normalize(read("invoice"));
  assert.deepEqual(Object.keys(model), ["header", "shape", "invariants", "derivations"]);
  assert.equal(model.header.urn, "urn:domain:billing:invoice");
  assert.equal(model.header.root, "invoice");
  assert.equal(model.header.version, read("invoice").version);
  const lineItems = model.shape.find((field) => field.name === "line-items");
  assert.equal(lineItems?.urn, "urn:domain:billing:invoice:shape:line-items");
  assert.deepEqual(
    lineItems?.items?.properties?.map((field) => field.urn),
    ["description", "item-id", "quantity", "unit-price-cents"].map((name) => `urn:domain:billing:invoice:shape:line-items:${name}`),
  );
  const subtotal = model.invariants.find((rule) => rule.expression.source.includes("sum("));
  assert.equal(subtotal?.urn, `urn:domain:billing:invoice:invariant:${subtotal?.id ?? ""}`);
  assert.equal(subtotal?.expression.tree.kind, "binary");
  const total = model.derivations.find((derivation) => derivation.name === "calculate-total");
  assert.equal(total?.urn, "urn:domain:billing:invoice:derivation:calculate-total");
  assert.deepEqual(total?.inputs, [
    { name: "subtotal-cents", type: "integer", field: "urn:domain:billing:invoice:shape:subtotal-cents" },
    { name: "tax-rate-percent", type: "number", field: "urn:domain:billing:invoice:shape:tax-rate-percent" },
  ]);
  assert.equal(total?.output, "integer");
  assert.deepEqual(normalize(read("account")).derivations[0]?.inputs, [{ name: "password", type: "string" }]);
});

test("the IR of the valid fixture is exactly this", () => {
  const meta = (summary: string, domainIntent: string) => ({ summary, domainIntent, examples: [], agentDirectives: [] });
  assert.deepEqual(normalize(readContract(new URL("../../fixtures/referential/valid.domain-contract.yaml", import.meta.url))), {
    header: { urn: "urn:domain:demo:widget", version: "1.0.0", root: "widget", meta: meta("A widget.", "Gives each failing fixture a valid base to change in one place.") },
    shape: [{ name: "status", urn: "urn:domain:demo:widget:shape:status", type: "string", enum: ["new", "done"], meta: meta("The state of the widget.", "Tells a finished widget from a new one.") }],
    invariants: [
      {
        id: "inv-01",
        urn: "urn:domain:demo:widget:invariant:inv-01",
        expression: { source: "widget.status !== null", tree: { kind: "binary", operator: "!==", left: { kind: "path", segments: ["widget", "status"] }, right: { kind: "null" } } },
        cases: [],
        meta: meta("A widget always has a state.", "Keeps every widget in a known state."),
      },
    ],
    derivations: [],
  });
});

test("an invariant that does not parse cannot be normalized", () => {
  const contract = structuredClone(read("account")) as { invariants: { expression: string }[] };
  contract.invariants[0]!.expression = "account.email !==";
  assert.throws(() => normalize(contract as unknown as ReturnType<typeof read>), /does not parse/);
});

test("canonical JSON sorts keys, keeps big integers exact and refuses what JSON cannot hold", () => {
  assert.equal(canonicalJson({ b: 1, a: [12345678901234567890n, 0.5, "x", null, true], c: undefined }), '{\n  "a": [\n    12345678901234567890,\n    0.5,\n    "x",\n    null,\n    true\n  ],\n  "b": 1\n}\n');
  assert.equal(canonicalJson({ a: [], b: {} }), '{\n  "a": [],\n  "b": {}\n}\n');
  for (const value of [Number.NaN, () => 1, Symbol("s")]) assert.throws(() => canonicalJson({ value }), /JSON/);
});
