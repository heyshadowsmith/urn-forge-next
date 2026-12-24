import assert from "node:assert/strict";
import { test } from "node:test";
import { commandOf } from "./command.ts";

test("check and test read their options and paths", () => {
  assert.deepEqual(commandOf(["check", "a", "b"]), { kind: "check", strict: false, paths: ["a", "b"], test: false, base: "HEAD" });
  assert.deepEqual(commandOf(["test", "--strict", "--base", "main", "a"]), { kind: "check", strict: true, paths: ["a"], test: true, base: "main" });
});

test("build reads its folder and paths", () => {
  assert.deepEqual(commandOf(["build", "--strict", "--out", "out", "a"]), { kind: "build", strict: true, paths: ["a"], out: "out" });
});

test("a command with a missing or misplaced part is not a command", () => {
  for (const given of [[], ["run"], ["check"], ["check", "--strict"], ["check", "a", "--strict"], ["check", "--base", "main", "a"], ["test", "--base"], ["test", "--base", "main"], ["build"], ["build", "a"], ["build", "--out"], ["build", "--out", "out"]]) {
    assert.equal(commandOf(given), undefined, given.join(" "));
  }
});
