import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { MARKER, squashTrailers } from "./report.ts";
import { verdictOrder } from "./scan.ts";
import type { Report, Verdict } from "./types.ts";

const [repo, number, sha, reportPath, commentPath] = process.argv.slice(2);

const gh = (...args: string[]): string => execFileSync("gh", ["api", ...args], { encoding: "utf8" });
const json = <T>(...args: string[]): T => JSON.parse(gh(...args)) as T;

const pages = <T>(path: string): T[] => {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const batch = json<T[]>(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
};

if (!existsSync(reportPath)) {
  gh("-X", "POST", `repos/${repo}/statuses/${sha}`, "-f", "state=error", "-f", "context=prisk", "-f", "description=The risk scan could not run");
  process.exit(0);
}

const report: Report = JSON.parse(readFileSync(reportPath, "utf8"));
const body = readFileSync(commentPath, "utf8");
const shadow = report.rollout === "shadow";
const enforcesBands = report.rollout === "bands" || report.rollout === "auto";

const comments = pages<{ id: number; body: string }>(`repos/${repo}/issues/${number}/comments`);
const existing = comments.find((c) => c.body.includes(MARKER));
if (existing === undefined) gh("-X", "POST", `repos/${repo}/issues/${number}/comments`, "-f", `body=${body}`);
else if (existing.body !== body) gh("-X", "PATCH", `repos/${repo}/issues/comments/${existing.id}`, "-f", `body=${body}`);

const pr = json<{ node_id: string; labels: { name: string }[] }>(`repos/${repo}/pulls/${number}`);
const label = `risk:${report.verdict}`;
const stale = pr.labels.map((l) => l.name).filter((name) => name.startsWith("risk:") && name !== label);
const previous = stale.map((name) => name.slice(5) as Verdict).find((v) => verdictOrder.includes(v));
for (const name of stale) gh("-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(name)}`);
if (!pr.labels.some((l) => l.name === label)) gh("-X", "POST", `repos/${repo}/issues/${number}/labels`, "-f", `labels[]=${label}`);

const failing = ["invalid", "split", "blocked"].includes(report.verdict) || (report.verdict === "elevated" && report.rollback_missing);
const enforced = !shadow && (report.rollout !== "hygiene" || ["invalid", "split"].includes(report.verdict));
const state = enforced && failing ? "failure" : "success";
const description = `${shadow ? "shadow: " : ""}${report.verdict}, risk ${report.risk}${report.rollback_missing && report.verdict === "elevated" ? ", needs ## Rollback" : ""}`;
gh("-X", "POST", `repos/${repo}/statuses/${sha}`, "-f", `state=${state}`, "-f", "context=prisk", "-f", `description=${description.slice(0, 140)}`);

if (enforcesBands && previous !== undefined && verdictOrder.indexOf(report.verdict) < verdictOrder.indexOf(previous)) {
  for (const review of pages<{ id: number; state: string }>(`repos/${repo}/pulls/${number}/reviews`).filter((r) => r.state === "APPROVED")) {
    gh("-X", "PUT", `repos/${repo}/pulls/${number}/reviews/${review.id}/dismissals`, "-f", `message=The risk verdict rose from ${previous} to ${report.verdict}, so approvals were cleared.`);
  }
}

if (report.rollout === "auto" && report.verdict === "auto") {
  gh(
    "graphql",
    "-f",
    "query=mutation($id: ID!, $body: String!) { enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: SQUASH, commitBody: $body }) { clientMutationId } }",
    "-f",
    `id=${pr.node_id}`,
    "-f",
    `body=${squashTrailers(report)}`,
  );
}
