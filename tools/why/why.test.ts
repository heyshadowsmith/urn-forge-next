import assert from "node:assert/strict";
import { test } from "node:test";
import { createRepo } from "../prisk/fixture.ts";
import { checkBranch, recordDirs } from "./branch.ts";
import { addedLinesBySection, checkMessage, checkReasons, checkTitle } from "./check.ts";
import * as v from "valibot";
import { normalize } from "../../products/urn-forge/src/ir/normalize.ts";
import { readContract } from "../../products/urn-forge/src/load/read.ts";
import { deletesBranchOf, hasTitleOf, isPushOf, pushedBranchOf, tamperingReason, titleOf } from "./why-guard.core.ts";
import { WhyGuardCommandSchema } from "./why-guard.gen.ts";
import { readCommand } from "./guard.ts";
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

test("the guard core gives the output of each case of the why-guard contract", () => {
  const contract = normalize(readContract(new URL("../../products/urn-forge/contracts/urnforge/why-guard.domain-contract.yaml", import.meta.url)));
  const derive = { "tampering-reason": tamperingReason, "is-push-of": isPushOf, "deletes-branch-of": deletesBranchOf, "pushed-branch-of": pushedBranchOf, "has-title-of": hasTitleOf, "title-of": titleOf };
  assert.deepEqual(contract.derivations.map((derivation) => derivation.cases.length), [10, 3, 4, 5, 3, 5]);
  for (const { name, cases } of contract.derivations) {
    for (const { inputs, output } of cases) assert.equal(derive[name as keyof typeof derive](v.parse(WhyGuardCommandSchema, inputs.command)), output, `${name} ${String(inputs.command)}`);
  }
});

test("each command runs through the boundary built from the why-guard contract", () => {
  assert.deepEqual(readCommand("git status"), { command: "git status", tampering: "", "is-push": false, "deletes-branch": false, "has-title": false });
  assert.throws(() => readCommand(7 as unknown as string), /urn:domain:urnforge:why-guard:shape:command/);
});

test("the guard tells a missing branch or title from an empty one", () => {
  assert.equal(readCommand("git push")["pushed-branch"], "");
  assert.equal(readCommand("git status")["pushed-branch"], undefined);
  assert.equal(readCommand("git push origin --delete claude/x")["deletes-branch"], true);
  assert.equal(readCommand('gh api -X POST repos/o/r/pulls -f title="" -f head=b').title, "");
  assert.equal(readCommand("gh api repos/o/r/pulls --input body.json").title, undefined);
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
