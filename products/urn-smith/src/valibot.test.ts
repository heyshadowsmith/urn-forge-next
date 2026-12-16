import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";

test("the product can parse a value with Valibot", () => {
  assert.equal(v.parse(v.string(), "invoice"), "invoice");
  assert.throws(() => v.parse(v.string(), 1));
});
