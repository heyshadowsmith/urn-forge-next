import { existsSync, readFileSync } from "node:fs";
import { githubApi, githubJson } from "../github-retry/gh.ts";
import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";
import { MARKER, squashTrailers } from "./report.ts";
import { Decimal } from "./runtime.ts";
import type { Report } from "./types.ts";

const [repo, number, sha, reportPath, commentPath] = process.argv.slice(2);

const callGithub = (...args: string[]): string => githubApi(args);
const readGithubJson = <T>(...args: string[]): T => githubJson<T>(args);

const pages = <T>(path: string): T[] => {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const batch = readGithubJson<T[]>(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
};

if (!existsSync(reportPath)) {
  callGithub("-X", "POST", `repos/${repo}/statuses/${sha}`, "-f", "state=error", "-f", "context=risk-scan", "-f", "description=The risk scan could not run");
  process.exit(0);
}

const report: Report = JSON.parse(readFileSync(reportPath, "utf8"));
const body = readFileSync(commentPath, "utf8");

const comments = pages<{ id: number; body: string }>(`repos/${repo}/issues/${number}/comments`);
const existing = comments.find((c) => c.body.includes(MARKER));
if (existing === undefined) githubApi(["-X", "POST", `repos/${repo}/issues/${number}/comments`, "-f", `body=${body}`], { retry: false });
else if (existing.body !== body) callGithub("-X", "PATCH", `repos/${repo}/issues/comments/${existing.id}`, "-f", `body=${body}`);

const pr = readGithubJson<{ node_id: string; labels: { name: string }[] }>(`repos/${repo}/pulls/${number}`);
const facts = { verdict: report.verdict, risk: Decimal.of(String(report.risk)), rollout: report.rollout, "rollback-missing": report.rollback_missing, labels: pr.labels.map((l) => l.name) };
const status = riskScan.prStatus(v.parse(riskScan.StatusFactsSchema, facts));
for (const name of status.stale) githubApi(["-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(name)}`], { ok: /HTTP 404/ });
if (!pr.labels.some((l) => l.name === status.label)) callGithub("-X", "POST", `repos/${repo}/issues/${number}/labels`, "-f", `labels[]=${status.label}`);

callGithub("-X", "POST", `repos/${repo}/statuses/${sha}`, "-f", `state=${status.state}`, "-f", "context=risk-scan", "-f", `description=${status.description}`);

if (status.dismiss) {
  for (const review of pages<{ id: number; state: string }>(`repos/${repo}/pulls/${number}/reviews`).filter((r) => r.state === "APPROVED")) {
    callGithub("-X", "PUT", `repos/${repo}/pulls/${number}/reviews/${review.id}/dismissals`, "-f", `message=The risk verdict rose from ${status.previous ?? ""} to ${report.verdict}, so approvals were cleared.`);
  }
}

if (status.automerge) {
  callGithub(
    "graphql",
    "-f",
    "query=mutation($id: ID!, $body: String!) { enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: SQUASH, commitBody: $body }) { clientMutationId } }",
    "-f",
    `id=${pr.node_id}`,
    "-f",
    `body=${squashTrailers(report)}`,
  );
}
