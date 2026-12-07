import assert from "node:assert/strict";
import { test } from "node:test";
import { readContract } from "../load/read.ts";
import { parseExpression } from "./parse.ts";

const contracts = new URL("../../contracts/", import.meta.url);

interface Rules {
  invariants?: { id: string; expression: string }[];
  preconditions?: { id: string; expression: string }[];
}

test("every invariant and precondition expression in the contracts parses", () => {
  for (const name of ["account", "invoice", "shipment", "urnforge/parser"]) {
    const contract = readContract(new URL(`${name}.domain-contract.yaml`, contracts)) as Rules;
    const rules = [...(contract.invariants ?? []), ...(contract.preconditions ?? [])];
    assert.ok(rules.length > 0, name);
    for (const rule of rules) {
      const result = parseExpression(rule.expression);
      assert.ok(result.ok, `${name} ${rule.id}: ${JSON.stringify(result)}`);
    }
  }
});

test("a malformed expression fails with the position of the problem", () => {
  for (const [source, at] of [
    ["", 0],
    ["   ", 3],
    ["a ===", 5],
    ["a.b +", 5],
    ["(a", 2],
    ["a)", 1],
    ["a # b", 2],
    ["a = b", 2],
    ["'open", 0],
    ["1.", 1],
    ["a < b < c", 6],
    ["a..b", 2],
    ["a.1", 2],
    ["!", 1],
    ["sum", 3],
    ["sum(a, x x)", 9],
    ["sum(a, x => )", 12],
    ["sum(1, x => x)", 4],
    ["a b", 2],
  ] as const) {
    const result = parseExpression(source);
    if (result.ok) assert.fail(`${source} parsed`);
    else assert.equal(result.at, at, `${source}: ${result.message}`);
  }
});

test("operators bind as the grammar in 05 orders them", () => {
  assert.deepEqual(parseExpression("!a === b || c && -1 + 2 * d.length >= 3"), {
    ok: true,
    expression: {
      kind: "binary",
      operator: "||",
      left: { kind: "binary", operator: "===", left: { kind: "unary", operator: "!", operand: { kind: "path", segments: ["a"] } }, right: { kind: "path", segments: ["b"] } },
      right: {
        kind: "binary",
        operator: "&&",
        left: { kind: "path", segments: ["c"] },
        right: {
          kind: "binary",
          operator: ">=",
          left: {
            kind: "binary",
            operator: "+",
            left: { kind: "unary", operator: "-", operand: { kind: "number", text: "1" } },
            right: { kind: "binary", operator: "*", left: { kind: "number", text: "2" }, right: { kind: "path", segments: ["d", "length"] } },
          },
          right: { kind: "number", text: "3" },
        },
      },
    },
  });
});

test("each kind of literal and the sum aggregate parse to their own nodes", () => {
  assert.deepEqual(parseExpression("sum(x.items, i => (i.price - 0.50)) !== null"), {
    ok: true,
    expression: {
      kind: "binary",
      operator: "!==",
      left: {
        kind: "sum",
        list: { kind: "path", segments: ["x", "items"] },
        variable: "i",
        body: { kind: "binary", operator: "-", left: { kind: "path", segments: ["i", "price"] }, right: { kind: "number", text: "0.50" } },
      },
      right: { kind: "null" },
    },
  });
  assert.deepEqual(parseExpression("'it is' === true || false"), {
    ok: true,
    expression: {
      kind: "binary",
      operator: "||",
      left: { kind: "binary", operator: "===", left: { kind: "string", value: "it is" }, right: { kind: "boolean", value: true } },
      right: { kind: "boolean", value: false },
    },
  });
});
