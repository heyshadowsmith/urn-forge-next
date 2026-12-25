import assert from "node:assert/strict";
import { test } from "node:test";
import { timeLimit, within } from "../shell/clock.ts";
import { tick } from "./budget.ts";
import { matchesOf } from "./regex.ts";

const forever = (): never => {
  for (;;) tick();
};

test("work that ends within its budget gives what it made", () => {
  assert.deepEqual(within(1000, () => 5), { made: 5 });
  assert.deepEqual(within(1000, () => undefined), { made: undefined });
});

test("work that runs past its budget stops and gives nothing, and the next work has its own budget", () => {
  assert.equal(within(5, forever), undefined);
  assert.deepEqual(within(1000, () => {
    tick();
    return 5;
  }), { made: 5 });
});

test("an inner budget never runs longer than the budget around it", () => {
  assert.equal(within(5, () => within(60_000, forever) ?? forever()), undefined);
});

test("an error of the work is thrown, and tick does nothing outside a budget", () => {
  assert.throws(() => within(1000, () => {
    throw new TypeError("a bug");
  }), TypeError);
  assert.doesNotThrow(tick);
});

test("the search for the matches of a pattern stops once the budget is spent, and finds them again later", () => {
  assert.equal(within(-1, () => matchesOf("[a-c]+x{2}", 7)), undefined);
  assert.equal(matchesOf("[a-c]+x{2}", 7)[0], "axx");
});

test("time that the thread waits, such as for a busy processor, does not count", () => {
  const wait = (): number => {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
    tick();
    return 5;
  };
  assert.deepEqual(within(100, wait), { made: 5 });
});

test("a limit that waited for the processor asks for the processor time a few times, and not at each step", (t) => {
  const spent = timeLimit(50);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  const asked = t.mock.method(process, "threadCpuUsage");
  let steps = 0;
  while (!spent()) steps += 1;
  assert.ok(steps > 1000, String(steps));
  assert.ok(asked.mock.callCount() < steps / 10, `${String(asked.mock.callCount())} of ${String(steps)}`);
});
