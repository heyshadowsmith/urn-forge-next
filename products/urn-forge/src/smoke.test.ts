import assert from "node:assert/strict";
import { test } from "node:test";
import { name } from "./index.ts";

test("the product package loads", () => {
  assert.equal(name, "urn-forge");
});
