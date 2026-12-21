import { existsSync, readFileSync } from "node:fs";
import { githubApi, githubJson } from "../github-retry/gh.ts";
import { MARKER } from "./report.ts";
import type { Report } from "./run.ts";

const [repo, number, sha, reportPath, commentPath] = process.argv.slice(2);

const callGithub = (...args: string[]): string => githubApi(args);
const readGithubJson = <T>(...args: string[]): T => githubJson<T>(args);
const status = (state: string, description: string): void => {
  callGithub("-X", "POST", `repos/${repo}/statuses/${sha}`, "-f", `state=${state}`, "-f", "context=docs-check", "-f", `description=${description.slice(0, 140)}`);
};

if (!existsSync(reportPath)) {
  status("error", "The docs check could not run");
  process.exit(0);
}

const report: Report = JSON.parse(readFileSync(reportPath, "utf8"));
const body = readFileSync(commentPath, "utf8");

const comments: { id: number; body: string }[] = [];
for (let page = 1; ; page++) {
  const batch = readGithubJson<{ id: number; body: string }[]>(`repos/${repo}/issues/${number}/comments?per_page=100&page=${page}`);
  comments.push(...batch);
  if (batch.length < 100) break;
}
const existing = comments.find((c) => c.body.includes(MARKER));
if (existing === undefined) githubApi(["-X", "POST", `repos/${repo}/issues/${number}/comments`, "-f", `body=${body}`], { retry: false });
else if (existing.body !== body) callGithub("-X", "PATCH", `repos/${repo}/issues/comments/${existing.id}`, "-f", `body=${body}`);

const labels = readGithubJson<{ labels: { name: string }[] }>(`repos/${repo}/pulls/${number}`).labels.map((l) => l.name);
const label = report.failures.length === 0 ? "docs:ok" : "docs:problems";
for (const name of labels.filter((n) => n.startsWith("docs:") && n !== label)) githubApi(["-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(name)}`], { ok: /HTTP 404/ });
if (!labels.includes(label)) {
  try {
    callGithub("-X", "POST", `repos/${repo}/labels`, "-f", `name=${label}`, "-f", `color=${label === "docs:ok" ? "0e8a16" : "d93f0b"}`);
  } catch {
    process.stderr.write(`The ${label} label already exists.\n`);
  }
  callGithub("-X", "POST", `repos/${repo}/issues/${number}/labels`, "-f", `labels[]=${label}`);
}

const shadow = report.mode === "shadow";
const count = report.failures.length;
status(shadow || count === 0 ? "success" : "failure", `${shadow ? "shadow: " : ""}${count === 0 ? "no problems" : `${count} problem${count === 1 ? "" : "s"}`}`);
