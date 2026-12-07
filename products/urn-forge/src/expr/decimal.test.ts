import assert from "node:assert/strict";
import { test } from "node:test";
import { add, compare, decimal, multiply, subtract, text } from "./decimal.ts";

test("0.1 + 0.2 is exactly 0.3", () => {
  assert.equal(compare(add(decimal("0.1"), decimal("0.2")), decimal("0.3")), 0);
});

test("an integer and a number compare by value, so 20 equals 20.0", () => {
  assert.equal(compare(decimal("20"), decimal("20.0")), 0);
  assert.equal(compare(decimal(20n), decimal(20.0)), 0);
});

test("a 30-digit product keeps every digit", () => {
  assert.equal(text(multiply(decimal("123456789012345.678901234567890"), decimal("987654321098765.432109876543210"))), "121932631137021795226185032733.6229233322374638011112635269");
});

test("each operation gives the result that proofs/expr.cjs gives", () => {
  const cases: [string, string, string, string, string, number][] = [
    ["0.1", "0.2", "0.3", "-0.1", "0.02", -1],
    ["1.005", "-2", "-0.995", "3.005", "-2.01", 1],
    ["-0.5", "-0.50", "-1", "0", "0.25", 0],
    ["99999999999999999999", "0.00000000000000000001", "99999999999999999999.00000000000000000001", "99999999999999999998.99999999999999999999", "0.99999999999999999999", 1],
    ["0", "-0", "0", "0", "0", 0],
    ["7", "3.25", "10.25", "3.75", "22.75", 1],
  ];
  for (const [a, b, sum, difference, product, order] of cases) {
    assert.equal(text(add(decimal(a), decimal(b))), sum, `${a} + ${b}`);
    assert.equal(text(subtract(decimal(a), decimal(b))), difference, `${a} - ${b}`);
    assert.equal(text(multiply(decimal(a), decimal(b))), product, `${a} * ${b}`);
    assert.equal(compare(decimal(a), decimal(b)), order, `${a} vs ${b}`);
  }
});

test("a record value becomes the decimal its shortest text names", () => {
  assert.equal(text(decimal(0.1)), "0.1");
  assert.equal(text(decimal(1e21)), "1000000000000000000000");
  assert.equal(text(decimal(1.5e-7)), "0.00000015");
  assert.equal(text(decimal(12345678901234567890n)), "12345678901234567890");
});

test("a value that is not a finite decimal is refused", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, "1.", "abc", ""]) {
    assert.throws(() => decimal(value), /not an exact decimal/, String(value));
  }
});
