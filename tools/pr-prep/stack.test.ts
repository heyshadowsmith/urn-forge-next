import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { openPullRequest, PullRequestFactsSchema } from "./pr-prep.generated.ts";
import { stackFacts, type GithubStack } from "./stack.ts";

const STACKS: GithubStack[] = [
  { number: 48, open: true, pull_requests: [{ number: 46, state: "open" }, { number: 47, state: "closed" }] },
  { number: 44, open: true, pull_requests: [{ number: 42, state: "open" }, { number: 43, state: "open" }] },
];

const stackProblem = (base: string, below: number | undefined, stacks: GithubStack[]): string | undefined => {
  const answer = openPullRequest(v.parse(PullRequestFactsSchema, { branch: "claude/x", "head-commit": "abc123", "prepared-commit": "abc123", verdict: "review", base, ...stackFacts(below, stacks) }));
  return answer.output === "refused" ? answer.value : undefined;
};

test("a pull request into main needs no stack", () => {
  assert.equal(stackProblem("main", undefined, STACKS), undefined);
});

test("a pull request on the top of a stack, or on a pull request in no stack, can join a stack", () => {
  assert.equal(stackProblem("claude/b", 43, STACKS), undefined);
  assert.equal(stackProblem("claude/c", 50, STACKS), undefined);
});

test("a pull request below the top of its stack cannot take a new pull request", () => {
  const problem = stackProblem("claude/a", 46, STACKS) ?? "";
  assert.match(problem, /#46 is not the top of stack #48: its top is #47, which is closed/);
  assert.match(stackProblem("claude/a", 42, STACKS) ?? "", /its top is #43, which is open/);
});

test("a base branch with no open pull request is refused", () => {
  assert.match(stackProblem("claude/gone", undefined, STACKS) ?? "", /No open pull request has the branch claude\/gone as its head/);
});
