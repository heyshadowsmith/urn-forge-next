import assert from "node:assert/strict";
import { test } from "node:test";
import { slowTold } from "./slow.ts";

test("a problem of time names the type that took most of it, and nothing when no type did", () => {
  assert.deepEqual(slowTold("urn:acme:rental:definition:day"), { found: "most of the time went into values of urn:acme:rental:definition:day" });
  assert.deepEqual(slowTold(undefined), {});
});
