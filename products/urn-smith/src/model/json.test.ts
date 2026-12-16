import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson } from "./json.ts";

test("canonical JSON sorts keys, keeps big integers exact and refuses what JSON cannot hold", () => {
  assert.equal(canonicalJson({ b: 1, a: [12345678901234567890n, 0.5, "x", null, true], c: undefined }), '{\n  "a": [\n    12345678901234567890,\n    0.5,\n    "x",\n    null,\n    true\n  ],\n  "b": 1\n}\n');
  assert.equal(canonicalJson({ a: [], b: {} }), '{\n  "a": [],\n  "b": {}\n}\n');
  for (const value of [Number.NaN, () => 1, Symbol("s")]) assert.throws(() => canonicalJson({ value }), /JSON/);
});
