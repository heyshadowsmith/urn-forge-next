import { readFileSync } from "node:fs";
import { ghApi } from "../github-retry/gh.ts";
import { type Summary, labelPlan, replaceBlock, stripAttribution } from "./summarize.ts";

const [repo, number, summaryPath] = process.argv.slice(2);
const summary: Summary = JSON.parse(readFileSync(summaryPath, "utf8"));

const gh = (...args: string[]): string => ghApi(args);

const pr = JSON.parse(gh(`repos/${repo}/pulls/${number}`));
const body: string = pr.body ?? "";
const next = stripAttribution(replaceBlock(body, summary.markdown));

if (next !== body) {
  gh("-X", "PATCH", `repos/${repo}/pulls/${number}`, "-f", `body=${next}`);
}

const { remove, add } = labelPlan(
  pr.labels.map((label: { name: string }) => label.name),
  summary.labels,
);

for (const label of remove) {
  ghApi(["-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(label)}`], { ok: /HTTP 404/ });
}
if (add.length > 0) {
  gh(
    "-X", "POST", `repos/${repo}/issues/${number}/labels`,
    ...add.flatMap((name) => ["-f", `labels[]=${name}`]),
  );
}
