import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { MARKER } from "./report.ts";
import type { Report } from "./run.ts";

const [repo, number, sha, reportPath, commentPath] = process.argv.slice(2);

const gh = (...args: string[]): string => execFileSync("gh", ["api", ...args], { encoding: "utf8" });
const json = <T>(...args: string[]): T => JSON.parse(gh(...args)) as T;
const status = (state: string, description: string): void => {
  gh("-X", "POST", `repos/${repo}/statuses/${sha}`, "-f", `state=${state}`, "-f", "context=docs-check", "-f", `description=${description.slice(0, 140)}`);
};

if (!existsSync(reportPath)) {
  status("error", "The docs check could not run");
  process.exit(0);
}

const report: Report = JSON.parse(readFileSync(reportPath, "utf8"));
const body = readFileSync(commentPath, "utf8");

const comments: { id: number; body: string }[] = [];
for (let page = 1; ; page++) {
  const batch = json<{ id: number; body: string }[]>(`repos/${repo}/issues/${number}/comments?per_page=100&page=${page}`);
  comments.push(...batch);
  if (batch.length < 100) break;
}
const existing = comments.find((c) => c.body.includes(MARKER));
if (existing === undefined) gh("-X", "POST", `repos/${repo}/issues/${number}/comments`, "-f", `body=${body}`);
else if (existing.body !== body) gh("-X", "PATCH", `repos/${repo}/issues/comments/${existing.id}`, "-f", `body=${body}`);

const labels = json<{ labels: { name: string }[] }>(`repos/${repo}/pulls/${number}`).labels.map((l) => l.name);
const label = report.failures.length === 0 ? "docs:ok" : "docs:gaps";
for (const name of labels.filter((n) => n.startsWith("docs:") && n !== label)) gh("-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(name)}`);
if (!labels.includes(label)) {
  try {
    gh("-X", "POST", `repos/${repo}/labels`, "-f", `name=${label}`, "-f", `color=${label === "docs:ok" ? "0e8a16" : "d93f0b"}`);
  } catch {
    process.stderr.write(`The ${label} label already exists.\n`);
  }
  gh("-X", "POST", `repos/${repo}/issues/${number}/labels`, "-f", `labels[]=${label}`);
}

const shadow = report.rollout === "shadow";
const count = report.failures.length;
status(shadow || count === 0 ? "success" : "failure", `${shadow ? "shadow: " : ""}${count === 0 ? "no gaps" : `${count} gap${count === 1 ? "" : "s"}`}`);
