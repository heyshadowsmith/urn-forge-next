import assert from "node:assert/strict";
import { test } from "node:test";
import { riskReportFile, standingProblem } from "./risk-report.ts";

test("the risk report of a commit lives in the Git directory under the full commit ID", () => {
  assert.equal(riskReportFile("/repo/.git", "abc123"), "/repo/.git/pr-prep-risk/abc123.json");
});

test("a branch that does not follow the standing reason needs no particular score", () => {
  assert.equal(standingProblem(false, { verdict: "review" }), undefined);
  assert.equal(standingProblem(false, undefined), undefined);
});

test("a branch that follows the standing reason passes only when the risk scan scores it auto", () => {
  assert.equal(standingProblem(true, { verdict: "auto" }), undefined);
  assert.match(standingProblem(true, { verdict: "review" }) ?? "", /follows the standing reason of decision 0038, but the risk scan scores it review, not auto/);
  assert.match(standingProblem(true, undefined) ?? "", /has no risk report/);
});
