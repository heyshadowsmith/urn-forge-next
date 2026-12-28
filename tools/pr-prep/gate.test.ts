import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createRepo, reportOf } from "../risk-scan/fixture.ts";
import { serialize } from "../risk-scan/report.ts";
import { riskReportFile } from "./risk-report.ts";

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

test("a new pull request with a variable for its repository is refused when it has a description or a variable for its head branch", () => {
  const described = gate("Bash", { command: "gh api repos/$R/pulls -f title=x -f head=a -F body=@body.md" });
  assert.equal(described.status, 2);
  assert.match(described.stderr, /Leave the description of a new pull request empty/);
  const hidden = gate("Bash", { command: 'gh api repos/$R/pulls -f title=x -f head="$B" -f base=main' });
  assert.equal(hidden.status, 2);
  assert.match(hidden.stderr, /Write the name of the head branch itself/);
});

test("a call that creates no pull request passes with a body", () => {
  assert.equal(gate("Bash", { command: "gh api repos/o/r/issues/1/comments -f body=Hi" }).status, 0);
});

test("the gate reads the prepared commit, the risk report and the stacks of a real repository", (t) => {
  const repo = createRepo();
  t.after(() => repo.remove());
  const git = (...args: string[]): void => {
    assert.equal(spawnSync("git", args, { cwd: repo.dir }).status, 0);
  };
  const first = repo.commit({ "a.txt": "a\n" }, "first");
  const head = repo.commit({ "a.txt": "b\n" }, "second");
  const bin = join(repo.dir, ".git", "bin");
  mkdirSync(bin);
  const answerGithub = (script: string): void => writeFileSync(join(bin, "gh"), `#!/bin/sh\n${script}\n`, { mode: 0o755 });
  const run = (base: string): { status: number | null; stderr: string } =>
    spawnSync(process.execPath, [GATE], {
      cwd: repo.dir,
      encoding: "utf8",
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
      input: JSON.stringify({ tool_name: "Bash", tool_input: { command: `gh api repos/o/r/pulls -f title=x -f head=main -f base=${base}` } }),
    });
  const refused = (base: string, reason: RegExp): void => {
    const { status, stderr } = run(base);
    assert.equal(status, 2);
    assert.match(stderr, reason);
  };

  refused("main", /has not been prepared/);
  git("update-ref", "refs/pr-prep/main", first);
  refused("main", /has commits after it was prepared/);
  git("update-ref", "refs/pr-prep/main", head);
  refused("main", /has no risk report/);
  const report = riskReportFile(join(repo.dir, ".git"), head);
  mkdirSync(join(repo.dir, ".git", "pr-prep-risk"));
  writeFileSync(report, JSON.stringify({ verdict: "review" }));
  refused("main", /has no risk report/);
  writeFileSync(report, serialize(reportOf({ verdict: "invalid" })));
  refused("main", /is invalid/);
  writeFileSync(report, serialize(reportOf({ verdict: "review" })));
  assert.equal(run("main").status, 0);

  answerGithub("exit 1");
  refused("claude/a", /could not read the stacks of the repository/);
  const stacks = JSON.stringify([{ number: 48, open: true, pull_requests: [{ number: 46, state: "open" }, { number: 47, state: "open" }] }]);
  const answerPull = (number: number): void => answerGithub(`case "$2" in *stacks*) echo '${stacks}';; *) echo '[{"number":${String(number)}}]';; esac`);
  answerPull(46);
  refused("claude/a", /#46 is not the top of stack #48/);
  answerPull(47);
  assert.equal(run("claude/b").status, 0);
});
