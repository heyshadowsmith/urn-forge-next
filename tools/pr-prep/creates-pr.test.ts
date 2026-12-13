import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { baseBranch, createsPr, headBranch, repoOf } from "./creates-pr.ts";

test("each request runs through the boundary built from the pr-prep contract", () => {
  assert.throws(() => createsPr("Bash", 7 as unknown as string), (error: unknown) => error instanceof v.ValiError && error.issues[0]?.path?.[0]?.key === "command");
});

test("pull request creation is caught", () => {
  assert.ok(createsPr("Bash", "gh pr create --fill"));
  assert.ok(createsPr("Bash", "gh api repos/o/r/pulls -f title=x -f head=b -f base=main"));
  assert.ok(createsPr("Bash", "gh api -X POST repos/o/r/pulls --input body.json"));
  assert.ok(createsPr("mcp__github__create_pull_request", ""));
});

test("reading pull requests is allowed", () => {
  assert.ok(!createsPr("Bash", "git status"));
  assert.ok(!createsPr("Bash", "gh api repos/o/r/pulls/1"));
  assert.ok(!createsPr("Bash", "gh api -X GET repos/o/r/pulls"));
  assert.ok(!createsPr("Bash", "gh api repos/o/r/pulls/1/files"));
});

test("the head branch comes from the request", () => {
  assert.equal(headBranch("gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=main"), "claude/a");
  assert.equal(headBranch("gh pr create --head claude/b --fill"), "claude/b");
  assert.equal(headBranch("gh pr create --fill"), undefined);
});

test("the base branch and the repository come from the request", () => {
  assert.equal(baseBranch("gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=claude/b"), "claude/b");
  assert.equal(baseBranch("gh pr create --base main --fill"), "main");
  assert.equal(baseBranch("gh pr create --fill"), undefined);
  assert.equal(repoOf("gh api -X POST repos/o/r/pulls -f head=b"), "o/r");
  assert.equal(repoOf("gh pr create --fill"), undefined);
});
