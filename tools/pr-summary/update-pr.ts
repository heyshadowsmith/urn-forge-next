import { readFileSync } from "node:fs";
import { githubApi } from "../github-retry/gh.ts";
import { type Summary, labelPlan, replaceBlock, stripAttribution } from "./summarize.ts";

const [repo, number, summaryPath] = process.argv.slice(2);
const summary: Summary = JSON.parse(readFileSync(summaryPath, "utf8"));

const callGithub = (...args: string[]): string => githubApi(args);

const pr = JSON.parse(callGithub(`repos/${repo}/pulls/${number}`));
const body: string = pr.body ?? "";
const next = stripAttribution(replaceBlock(body, summary.markdown));

if (next !== body) {
  callGithub("-X", "PATCH", `repos/${repo}/pulls/${number}`, "-f", `body=${next}`);
}

const { remove, add } = labelPlan(
  pr.labels.map((label: { name: string }) => label.name),
  summary.labels,
);

for (const label of remove) {
  githubApi(["-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(label)}`], { ok: /HTTP 404/ });
}
if (add.length > 0) {
  callGithub(
    "-X", "POST", `repos/${repo}/issues/${number}/labels`,
    ...add.flatMap((name) => ["-f", `labels[]=${name}`]),
  );
}
