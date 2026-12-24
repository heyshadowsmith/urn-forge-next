import assert from "node:assert/strict";
import { test } from "node:test";
import { tick, type TimeLimit, within } from "./budget.ts";

const after = (ticks: number): TimeLimit => {
  let left = ticks;
  return () => (left -= 1) < 0;
};

const count = (ticks: number) => (): number => {
  for (let done = 0; done < ticks; done += 1) tick();
  return ticks;
};

test("work stops when the limit that it is given says so, with no clock", () => {
  assert.deepEqual(within(after(3), count(3)), { made: 3 });
  assert.equal(within(after(3), count(4)), undefined);
});

test("the limit around the work also stops it, and ends with its own work", () => {
  assert.equal(within(after(3), () => within(after(100), count(4)) ?? count(1)()), undefined);
  assert.doesNotThrow(count(1000));
});
