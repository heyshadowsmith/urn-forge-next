import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const GATE = new URL("./gate.ts", import.meta.url).pathname;

const gate = (toolName: string, toolInput: Record<string, string>): { status: number | null; stderr: string } =>
  spawnSync(process.execPath, [GATE], { encoding: "utf8", input: JSON.stringify({ tool_name: toolName, tool_input: toolInput }) });

const CREATE = "gh api repos/o/r/pulls -f title=x -f head=no-such-branch -f base=main";

test("a new pull request with a description is refused", () => {
  for (const { status, stderr } of [
    gate("Bash", { command: `${CREATE} -F body=@body.md` }),
    gate("mcp__github__create_pull_request", { title: "x", head: "no-such-branch", body: "Intro" }),
  ]) {
    assert.equal(status, 2);
    assert.match(stderr, /Leave the description of a new pull request empty/);
  }
});

test("a new pull request with an empty description goes on to the next check", () => {
  for (const { stderr } of [gate("Bash", { command: `${CREATE} -f body=""` }), gate("Bash", { command: CREATE })]) {
    assert.doesNotMatch(stderr, /Leave the description/);
  }
});

test("a call that creates no pull request passes with a body", () => {
  assert.equal(gate("Bash", { command: "gh api repos/o/r/issues/1/comments -f body=Hi" }).status, 0);
});
