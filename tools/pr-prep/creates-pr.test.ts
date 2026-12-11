import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { baseBranch, createsPr, headBranch, repoOf } from "./creates-pr.ts";
import { baseBranch as baseOf, CommandTextSchema, createsPullRequest, headBranch as headOf, repo, ToolCallSchema } from "./pr-prep.gen.ts";

const text = (command: string) => v.parse(CommandTextSchema, { command });

test("creates-pull-request catches each way to create a pull request, and lets each read through", () => {
  const cases: [string, string, boolean][] = [
    ["Bash", "gh pr create --fill", true],
    ["Bash", "gh api repos/o/r/pulls -f title=x -f head=b -f base=main", true],
    ["Bash", "gh api -X POST repos/o/r/pulls --input body.json", true],
    ["Bash", "cd a && gh api repos/o/r/pulls -F body=@b.md", true],
    ["Bash", 'gh api "repos/o/r/pulls" -f head=b', true],
    ["mcp__github__create_pull_request", "", true],
    ["Bash", "git status", false],
    ["Bash", "gh api repos/o/r/pulls/1", false],
    ["Bash", "gh api -X GET repos/o/r/pulls", false],
    ["Bash", "gh api --method GET repos/o/r/pulls", false],
    ["Bash", "gh api repos/o/r/pulls/1/files", false],
    ["Bash", "echo gh pr created", false],
    ["Bash", "gh pr list", false],
  ];
  for (const [tool, command, expected] of cases) assert.equal(createsPullRequest(v.parse(ToolCallSchema, { "tool-name": tool, command })), expected, `${tool} ${command}`);
});

test("head-branch, base-branch and repo give the value that the command names, and no value when it names none", () => {
  assert.deepEqual(headOf(text("gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=main")), { output: "named", value: "claude/a" });
  assert.deepEqual(headOf(text("gh pr create --head claude/b --fill")), { output: "named", value: "claude/b" });
  assert.deepEqual(headOf(text("gh pr create --fill")), { output: "unnamed" });
  assert.deepEqual(baseOf(text("gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=claude/b")), { output: "named", value: "claude/b" });
  assert.deepEqual(baseOf(text("gh pr create --base main --fill")), { output: "named", value: "main" });
  assert.deepEqual(baseOf(text("gh pr create -B main --fill")), { output: "named", value: "main" });
  assert.deepEqual(baseOf(text("gh pr create --fill")), { output: "unnamed" });
  assert.deepEqual(repo(text("gh api -X POST repos/o/r/pulls -f head=b")), { output: "named", value: "o/r" });
  assert.deepEqual(repo(text("gh pr create --fill")), { output: "unnamed" });
});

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
