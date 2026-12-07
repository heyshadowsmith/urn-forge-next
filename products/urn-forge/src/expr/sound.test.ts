import assert from "node:assert/strict";
import { test } from "node:test";
import { parseExpression } from "./parse.ts";
import { type Field, soundness } from "./sound.ts";

const shape: Record<string, Field> = {
  status: { type: "string" },
  "weight-kg": { type: "number" },
  count: { type: "integer" },
  paid: { type: "boolean" },
  tags: { type: "array" },
  customer: { type: "object", properties: { "full-name": { type: "string" } } },
  "line-items": { type: "array", items: { type: "object", properties: { quantity: { type: "integer" }, price: { type: "number" }, note: { type: "string" } } } },
};

const reason = (source: string): string => {
  const parsed = parseExpression(source);
  if (!parsed.ok) return assert.fail(`${source}: ${parsed.message}`);
  return soundness(parsed.expression, "x", shape) ?? "sound";
};

test("sound expressions pass, by the four checks in 05", () => {
  for (const source of [
    "x.status !== null && x.weightKg > 0",
    "x.count === 20.0",
    "x.status < 'b' || !x.paid",
    "x.customer.fullName !== ''",
    "x.lineItems.length > 0 && x.tags.length === 0",
    "sum(x.lineItems, i => i.quantity * i.price) >= -x.count + 1",
    "sum(x.lineItems, i => sum(x.lineItems, j => j.quantity)) > 0",
    "x.paid === null",
    "sum(x.tags, i => 1) > 0",
  ]) {
    assert.equal(reason(source), "sound", source);
  }
});

test("each unsound expression gives its reason", () => {
  for (const [source, expected] of [
    ["y.status !== null", "y is not the root x or a sum variable"],
    ["x.colour !== null", "x has no field colour"],
    ["x.customer.age > 1", "customer has no field age"],
    ["x.status.length > 1", "status has no field length"],
    ["x.status === 1", "=== and !== compare string with integer"],
    ["x.status > 1", "< <= > >= order string with integer"],
    ["x.paid + 1 > 0", "+ - * need numbers, not boolean and integer"],
    ["-x.status === 'a'", "- needs a number, not string"],
    ["!x.count", "! needs a boolean, not integer"],
    ["x.paid && x.count", "&& and || need booleans, not boolean and integer"],
    ["sum(x.status, i => 1) > 0", "sum needs an array, not string"],
    ["sum(x.tags, i => i.size) > 0", "i reads an array with no declared items"],
    ["sum(x.lineItems, i => i.note) > 0", "sum needs a numeric body, not string"],
    ["x.count", "the result is integer, not boolean"],
    ["x.customer === x.lineItems", "=== and !== compare object with array"],
  ] as const) {
    assert.equal(reason(source), expected, source);
  }
});
