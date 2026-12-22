import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { reportOf } from "./fixture.ts";
import { MARKER, serialize } from "./report.ts";
import type { Report } from "./types.ts";

const ADAPTER = new URL("./github.ts", import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), "risk-scan-gh-"));
after(() => rmSync(dir, { recursive: true, force: true }));

const FAKE_GH = `#!/usr/bin/env node
const fs = require("node:fs");
const args = process.argv.slice(2);
fs.appendFileSync(process.env.GH_LOG, JSON.stringify(args) + "\\n");
const path = args.find((a) => a.startsWith("repos/")) ?? "";
const state = JSON.parse(process.env.GH_STATE);
if (args.includes("-X")) process.stdout.write("{}");
else if (path.includes("/comments?")) process.stdout.write(JSON.stringify(path.includes("page=1&") || path.endsWith("page=1") ? state.comments : []));
else if (path.includes("/reviews?")) process.stdout.write(JSON.stringify(state.reviews));
else process.stdout.write(JSON.stringify({ node_id: "PR_1", labels: state.labels.map((name) => ({ name })) }));
`;
writeFileSync(join(dir, "gh"), FAKE_GH);
chmodSync(join(dir, "gh"), 0o755);

interface State {
  comments?: { id: number; body: string }[];
  labels?: string[];
  reviews?: { id: number; state: string }[];
}

let run = 0;
const adapter = (report: Report | undefined, state: State = {}): string[][] => {
  run++;
  const log = join(dir, `log-${run}`);
  const reportPath = join(dir, `report-${run}.json`);
  const commentPath = join(dir, `comment-${run}.md`);
  writeFileSync(log, "");
  if (report !== undefined) writeFileSync(reportPath, serialize(report));
  writeFileSync(commentPath, `${MARKER}\nnew`);
  const result = spawnSync(process.execPath, [ADAPTER, "o/r", "7", "abc", reportPath, commentPath], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, GH_LOG: log, GH_STATE: JSON.stringify({ comments: [], labels: [], reviews: [], ...state }) },
  });
  assert.equal(result.status, 0, result.stderr);
  return readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as string[]);
};

const writes = (calls: string[][]): string[] => calls.filter((c) => c.includes("-X") || c.includes("graphql")).map((c) => c.filter((a) => a !== "api").join(" "));

test("a missing report sets an error status and nothing else", () => {
  assert.deepEqual(writes(adapter(undefined)), ["-X POST repos/o/r/statuses/abc -f state=error -f context=risk-scan -f description=The risk scan could not run"]);
});

test("in shadow mode the adapter comments and labels but never fails", () => {
  const calls = writes(adapter(reportOf({ verdict: "blocked", risk: 100, band: "blocked" }), { labels: ["risk:review", "other"] }));
  assert.deepEqual(calls, [
    `-X POST repos/o/r/issues/7/comments -f body=${MARKER}\nnew`,
    "-X DELETE repos/o/r/issues/7/labels/risk%3Areview",
    "-X POST repos/o/r/issues/7/labels -f labels[]=risk:blocked",
    "-X POST repos/o/r/statuses/abc -f state=success -f context=risk-scan -f description=shadow: blocked, risk 100",
  ]);
});

test("with bands enforced a rising verdict fails and clears approvals", () => {
  const calls = writes(
    adapter(reportOf({ rollout: "bands", verdict: "elevated", risk: 60, band: "elevated", rollback_missing: true }), {
      comments: [{ id: 5, body: `${MARKER}\nold` }],
      labels: ["risk:review"],
      reviews: [{ id: 9, state: "APPROVED" }, { id: 10, state: "COMMENTED" }],
    }),
  );
  assert.deepEqual(calls, [
    `-X PATCH repos/o/r/issues/comments/5 -f body=${MARKER}\nnew`,
    "-X DELETE repos/o/r/issues/7/labels/risk%3Areview",
    "-X POST repos/o/r/issues/7/labels -f labels[]=risk:elevated",
    "-X POST repos/o/r/statuses/abc -f state=failure -f context=risk-scan -f description=elevated, risk 60, needs ## Rollback",
    "-X PUT repos/o/r/pulls/7/reviews/9/dismissals -f message=The risk verdict rose from review to elevated, so approvals were cleared.",
  ]);
});

test("hygiene enforces only invalid and split, and auto enables auto-merge with a merge commit", () => {
  const same = { comments: [{ id: 5, body: `${MARKER}\nnew` }], labels: ["risk:blocked"] };
  assert.deepEqual(writes(adapter(reportOf({ rollout: "hygiene", verdict: "blocked" }), same)), [
    "-X POST repos/o/r/statuses/abc -f state=success -f context=risk-scan -f description=blocked, risk 18",
  ]);
  assert.ok(writes(adapter(reportOf({ rollout: "hygiene", verdict: "split" }), same)).some((c) => c.includes("state=failure")));
  const auto = writes(adapter(reportOf({ rollout: "auto", verdict: "auto", risk: 4, band: "auto" }), { labels: ["risk:auto"] }));
  assert.ok(auto.at(-1)!.startsWith("graphql -f query=mutation"));
  assert.match(auto.at(-1)!, /mergeMethod: MERGE,/);
  assert.ok(auto.at(-1)!.endsWith("-f id=PR_1 -f body=Effect: modify\nRisk-Score: 4\nRisk-Band: auto"));
});
