import assert from "node:assert/strict";
import { test } from "node:test";
import { tick, timed, type TimeLimit, within } from "./budget.ts";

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

const slowestOf = (work: () => unknown): unknown[] => {
  let clock = 0;
  const told: unknown[] = [];
  const steps = after(10);
  const limit: TimeLimit = Object.assign(() => {
    clock += 1;
    return steps();
  }, { now: () => clock });
  assert.equal(within(limit, work, (slowest) => told.push(slowest)), undefined);
  return told;
};

test("work that runs out of time names the innermost type that took at least half of it", () => {
  assert.deepEqual(slowestOf(() => timed("outer", () => {
    timed("quick", count(1));
    timed("slow", count(100));
  })), ["slow"]);
  assert.deepEqual(slowestOf(() => timed("same", () => timed("same", count(100)))), ["same"]);
});

test("work where no type took half of the time names none", () => {
  assert.deepEqual(slowestOf(() => {
    for (let index = 0; index < 100; index += 1) timed(`type-${String(index)}`, count(1));
  }), [undefined]);
});
