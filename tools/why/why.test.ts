import assert from "node:assert/strict";
import { test } from "node:test";
import { createRepo } from "../prisk/fixture.ts";
import { checkBranch, recordDirs } from "./branch.ts";
import { addedLinesBySection, checkMessage, checkReasons, checkTitle } from "./check.ts";
import { prTitle, pushedBranch, tampering } from "./guard.ts";
import { answersFrom, type HookInput } from "./ledger.ts";

const QUESTIONS = [
  {
    question: "Why does the fix matter?",
    multiSelect: true,
    options: [
      { label: "Green checks", description: "A brief glitch no longer turns a check red." },
      { label: "No duplicates (Recommended)", description: "A comment is created only once." },
    ],
  },
  { question: "Title?", options: [{ label: "Glitches", description: "fix: keep a brief glitch from turning a check red" }] },
];

const hook = (answers: Record<string, string | string[]>, extra: Partial<HookInput> = {}): HookInput => ({
  session_id: "s1",
  tool_use_id: "t1",
  tool_name: "AskUserQuestion",
  tool_input: { questions: QUESTIONS },
  tool_response: { questions: QUESTIONS, answers },
  ...extra,
});

const LEDGER = answersFrom(hook({ "Why does the fix matter?": "Green checks, No duplicates (Recommended)", "Title?": "Glitches" }), "2026-12-05T00:00:00Z");

test("each picked option is recorded with its text, and a recommended pick is marked", () => {
  assert.deepEqual(LEDGER.map((answer) => [answer.kind, answer.text, answer.recommended]), [
    ["option", "A brief glitch no longer turns a check red.", false],
    ["option", "A comment is created only once.", true],
    ["option", "fix: keep a brief glitch from turning a check red", false],
  ]);
});

test("typed text is recorded as typed, and a subagent records nothing", () => {
  const typed = answersFrom(hook({ "Title?": "fix: my own words" }), "t");
  assert.deepEqual(typed.map((answer) => [answer.kind, answer.text]), [["typed", "fix: my own words"]]);
  assert.deepEqual(answersFrom(hook({ "Title?": "Glitches" }, { agent_id: "a1" }), "t"), []);
  assert.deepEqual(answersFrom(hook({ "Title?": "Glitches" }, { tool_name: "Bash" }), "t"), []);
});

test("answers given as lists of labels are recorded like answers given as text", () => {
  const listed = answersFrom(hook({ "Why does the fix matter?": ["Green checks", "No duplicates (Recommended)"], "Title?": ["Glitches"] }), "2026-12-05T00:00:00Z");
  assert.deepEqual(listed, LEDGER);
  const typed = answersFrom(hook({ "Title?": ["fix: my own words"] }), "t");
  assert.deepEqual(typed.map((answer) => [answer.kind, answer.text]), [["typed", "fix: my own words"]]);
});

const commit = (body: string, trailers: string[] = []): string => `fix: retry calls\n\n${body}\n\nEffect: modify${trailers.map((t) => `\n${t}`).join("")}`;

test("each body line must be the text of an option that the human picked", () => {
  assert.deepEqual(checkMessage(commit("A brief glitch no longer turns a check red.\nA comment is created only once."), LEDGER), []);
  assert.deepEqual(checkMessage(commit("A comment is created only once."), LEDGER), []);
  assert.equal(checkMessage(commit("A glitch no longer turns a check red."), LEDGER)[0].rule, "why-from-human");
  assert.equal(checkMessage(commit("Made up by an agent."), LEDGER).length, 1);
  assert.equal(checkMessage(commit("A comment is created only once.\nAnd one more reason."), LEDGER).length, 1);
  assert.equal(checkMessage("fix: no body\n\nEffect: modify", LEDGER)[0].rule, "why-from-human");
});

test("typed text never counts until the human picks it as an option", () => {
  const typed = answersFrom(hook({ "Title?": "My own words." }), "t");
  assert.equal(checkMessage(commit("My own words."), typed)[0].rule, "why-from-human");
});

test("a commit that follows a decision may say only that, or that plus answers", () => {
  assert.deepEqual(checkMessage(commit("Follows decision 0014.", ["Decision: 0014"]), LEDGER), []);
  assert.deepEqual(checkMessage(commit("Follows decision 0014.\nA comment is created only once.", ["Decision: 0014"]), LEDGER), []);
  assert.equal(checkMessage(commit("Follows decision 0014.\nAnd my own reason.", ["Decision: 0014"]), LEDGER).length, 1);
  assert.equal(checkMessage(commit("Follows decision 0015.", ["Decision: 0014"]), LEDGER).length, 1);
});

test("a pull request title must be the text of a picked option", () => {
  assert.deepEqual(checkTitle("fix: keep a brief glitch from turning a check red", LEDGER), []);
  assert.equal(checkTitle("fix: a title an agent wrote", LEDGER).length, 1);
});

test("new reasons in a decision record must be picked answers", () => {
  const before = "# 0019: X\n\n## Options considered\n\n- Old: old reason.\n\n## Consequences\n\nOld consequence.\n";
  const after = `${before.replace("Old consequence.\n", "Old consequence.\nA comment is created only once.\nAn agent wrote this.\n")}`.replace("- Old: old reason.\n", "- Old: old reason.\n- Retry all: A brief glitch no longer turns a check red.\n");
  const problems = checkReasons("r.md", addedLinesBySection(before, after), LEDGER);
  assert.deepEqual(problems.map((p) => p.message), ['r.md: "An agent wrote this." is not the text of an option that the human picked']);
});

test("the guard blocks ways around the hooks and the ledger", () => {
  for (const command of ["cat .git/why-ledger.jsonl", "git commit --no-verify -m x", "git commit -nm x", "git -c core.hooksPath=/dev/null commit -m x", "HUSKY=0 git commit -m x", "env -u CLAUDECODE git commit -m x"]) {
    assert.ok(tampering(command) !== undefined, command);
  }
  for (const command of ["git commit -F msg.txt", "git commit --amend -F m.txt", "git log -n 5", "git push -q origin b"]) assert.equal(tampering(command), undefined, command);
});

test("the guard finds the pushed branch and the pull request title", () => {
  assert.equal(pushedBranch("git push -q -u origin claude/x 2>&1 | grep -v remote"), "claude/x");
  assert.equal(pushedBranch("git push --force-with-lease=a:b origin claude/y"), "claude/y");
  assert.equal(pushedBranch("git push"), "");
  assert.equal(pushedBranch("git status"), undefined);
  assert.equal(prTitle('gh api -X POST repos/o/r/pulls -f title="fix: keep it" -f head=b'), "fix: keep it");
  assert.equal(prTitle("gh api repos/o/r/pulls -f title='docs: x y' -f head=b"), "docs: x y");
  assert.equal(prTitle("gh api repos/o/r/pulls --input body.json"), undefined);
});

test("a branch check skips published messages and checks every new commit", (t) => {
  const repo = createRepo();
  t.after(() => repo.remove());
  repo.commit({ "a.txt": "1\n" }, "chore: start\n\nBecause.\n\nEffect: none");
  repo.branch("pr");
  repo.commit({ "a.txt": "2\n" }, commit("A brief glitch no longer turns a check red."));
  repo.commit({ "a.txt": "3\n" }, commit("An agent guessed this."));
  const problems = checkBranch(repo.dir, "main", "pr", LEDGER);
  assert.deepEqual(problems.map((p) => p.rule), ["why-from-human"]);
});

test("the records to check come from the docs map, with the folders of products", () => {
  assert.deepEqual(recordDirs(undefined), ["knowledge/decisions"]);
  const map = "version: 1\nrollout: shadow\nsites: []\ndecisions: { dir: knowledge/decisions, dirs: [products/p/decisions], triggers: [] }\nreadme_optional: []\nunlisted: []\ndrift: []\nduplicates: { min_words: 8, exempt: [] }\n";
  assert.deepEqual(recordDirs(map), ["knowledge/decisions", "products/p/decisions"]);
});
