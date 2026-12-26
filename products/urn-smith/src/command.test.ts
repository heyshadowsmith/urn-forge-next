import assert from "node:assert/strict";
import { test } from "node:test";
import { commandOf, exitCodeOf, helpAsked } from "./command.ts";

test("check and test read their options and paths", () => {
  assert.deepEqual(commandOf(["check", "a", "b"]), { kind: "check", strict: false, paths: ["a", "b"] });
  assert.deepEqual(commandOf(["test", "--strict", "--base", "main", "a"]), { kind: "test", strict: true, base: "main", paths: ["a"] });
  assert.deepEqual(commandOf(["test", "a"]), { kind: "test", strict: false, base: "HEAD", paths: ["a"] });
});

test("build reads its folder and paths", () => {
  assert.deepEqual(commandOf(["build", "--strict", "--out", "out", "a"]), { kind: "build", strict: true, out: "out", paths: ["a"] });
});

test("a command with a missing or misplaced part is not a command", () => {
  for (const given of [[], ["run"], ["check"], ["check", "--strict"], ["check", "a", "--strict"], ["check", "--base", "main", "a"], ["test", "--base"], ["test", "--base", "main"], ["build"], ["build", "a"], ["build", "--out"], ["build", "--out", "out"]]) {
    assert.equal(commandOf(given), undefined, given.join(" "));
  }
});

test("a word that starts with -- and is no option of its place is never a path, a folder or a Git ref", () => {
  for (const given of [["check", "--verbose", "a"], ["check", "a", "--verbose"], ["test", "--out", "x", "a"], ["test", "--base", "--strict", "a"], ["build", "--out", "--strict", "a"], ["build", "--out", "out", "a", "--strict"], ["build", "--out", "out", "--base"]]) {
    assert.equal(commandOf(given), undefined, given.join(" "));
  }
  assert.deepEqual(commandOf(["check", "./--name"]), { kind: "check", strict: false, paths: ["./--name"] });
});

test("--help asks for help as the first word, or right after a command", () => {
  for (const given of [["--help"], ["check", "--help"], ["build", "--help"], ["test", "--help", "a"]]) assert.equal(helpAsked(given), true, given.join(" "));
  for (const given of [[], ["check"], ["run", "--help"], ["check", "a", "--help"]]) assert.equal(helpAsked(given), false, given.join(" "));
});

test("an exit code is 2 for a command that is not understood, 1 for an error or a warning of a strict run, and 0 otherwise", () => {
  const codes = [true, false].flatMap((strict) => [true, false].flatMap((errors) => [true, false].map((warnings) => exitCodeOf({ understood: true, strict, errors, warnings }))));
  assert.deepEqual(codes, [1, 1, 1, 0, 1, 1, 0, 0]);
  assert.equal(exitCodeOf({ understood: false, strict: false, errors: false, warnings: false }), 2);
});
