import assert from "node:assert/strict";
import { test } from "node:test";
import { riskProblem, riskReportFile } from "./risk-report.ts";

test("the risk report of a commit lives in the Git directory under the full commit ID", () => {
  assert.equal(riskReportFile("/repo/.git", "abc123"), "/repo/.git/pr-prep-risk/abc123.json");
});

test("a head with a risk report that is not invalid can open a pull request", () => {
  assert.equal(riskProblem("claude/a", "abc123", { verdict: "review" }), undefined);
  assert.equal(riskProblem("claude/a", "abc123", { verdict: "elevated" }), undefined);
});

test("a head with no risk report is refused, and the message names the command that writes it", () => {
  assert.match(riskProblem("claude/a", "abc123", undefined) ?? "", /Branch claude\/a has no risk report for abc123\. Run node tools\/pr-prep\/risk-scan\.ts/);
});

test("a head whose risk report is invalid is refused until its trailers are fixed", () => {
  assert.match(riskProblem("claude/a", "abc123", { verdict: "invalid" }) ?? "", /The risk report of claude\/a is invalid\. Fix the trailers/);
});
