import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { openPullRequest, PullRequestFactsSchema } from "./pr-prep.generated.ts";
import { reportOf } from "../risk-scan/fixture.ts";
import { serialize } from "../risk-scan/report.ts";
import { reportVerdict, riskReportFile } from "./risk-report.ts";

const riskProblem = (branch: string, commit: string, report: { verdict: string } | undefined): string | undefined => {
  const answer = openPullRequest(v.parse(PullRequestFactsSchema, { branch, "head-commit": commit, "prepared-commit": commit, base: "main", stacks: [], ...report }));
  return answer.output === "refused" ? answer.value : undefined;
};

test("the risk report of a commit lives in the Git directory under the full commit ID", () => {
  assert.equal(riskReportFile("/repo/.git", "abc123"), "/repo/.git/pr-prep-risk/abc123.json");
});

test("only a report that the risk scan wrote has a verdict", () => {
  assert.equal(reportVerdict(serialize(reportOf({ verdict: "elevated" }))), "elevated");
  assert.equal(reportVerdict('{ "verdict": "auto" }'), undefined);
  assert.equal(reportVerdict("not JSON"), undefined);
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

test("the risk scan reuses the coverage that check-commits saved for the tree of the head, and runs the tests without it", async () => {
  const { savedCoverage } = await import("./risk-report.ts");
  assert.equal(savedCoverage("/repo/.git/pr-prep-cache", "abc", (path) => path === "/repo/.git/pr-prep-cache/abc.lcov.info"), "/repo/.git/pr-prep-cache/abc.lcov.info");
  assert.equal(savedCoverage("/repo/.git/pr-prep-cache", "abc", () => false), undefined);
});
