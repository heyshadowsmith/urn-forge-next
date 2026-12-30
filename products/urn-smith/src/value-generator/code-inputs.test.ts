import assert from "node:assert/strict";
import { test } from "node:test";
import type { ValueModel } from "../model/model.ts";
import { inputsWithNumbers } from "./code-inputs.ts";
import { plainOf } from "./value-generator.ts";

const plain = (inputs: ValueModel[]): unknown[] => inputs.map((input) => plainOf(input, Number));
const n = (decimal: string): ValueModel => ({ decimal });

test("each number takes the place of each decimal, with the others as they are, at 1 and at 0", () => {
  const found = plain(inputsWithNumbers([{ map: { price: n("30"), qty: n("3") } }], ["100"], 50));
  for (const input of [{ price: 100, qty: 3 }, { price: 30, qty: 100 }, { price: 100, qty: 1 }, { price: 100, qty: 0 }]) assert.ok(found.some((each) => JSON.stringify(each) === JSON.stringify(input)), JSON.stringify(input));
});

test("a date moves to that many days from each date of the input, and a list gets that many items", () => {
  const dates = plain(inputsWithNumbers([{ map: { due: { string: "2026-01-01" }, back: { string: "2026-03-01" } } }], ["14"], 50));
  assert.ok(dates.some((each) => JSON.stringify(each) === '{"due":"2026-01-01","back":"2026-01-15"}'));
  assert.ok(dates.some((each) => JSON.stringify(each) === '{"due":"2026-02-15","back":"2026-03-01"}'));
  assert.ok(plain(inputsWithNumbers([{ list: [n("5"), n("6")] }], ["3"], 50)).some((each) => JSON.stringify(each) === "[5,6,5]"));
});

test("no more inputs than asked for are made, and none twice", () => {
  const found = inputsWithNumbers([{ list: Array.from({ length: 50 }, (_, index) => n(String(index))) }], ["1", "2", "3"], 40);
  assert.equal(found.length, 40);
  assert.equal(new Set(found.map((each) => JSON.stringify(each))).size, 40);
});
