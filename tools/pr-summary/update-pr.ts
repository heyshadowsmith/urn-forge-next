import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { type Summary, replaceBlock } from "./summarize.ts";

const [repo, number, summaryPath] = process.argv.slice(2);
const summary: Summary = JSON.parse(readFileSync(summaryPath, "utf8"));

const gh = (...args: string[]): string =>
  execFileSync("gh", ["api", ...args], { encoding: "utf8" });

const pr = JSON.parse(gh(`repos/${repo}/pulls/${number}`));
const body: string = pr.body ?? "";
const next = replaceBlock(body, summary.markdown);

if (next !== body) {
  gh("-X", "PATCH", `repos/${repo}/pulls/${number}`, "-f", `body=${next}`);
}

const managed = (name: string): boolean =>
  ["complexity: ", "type: ", "needs: "].some((prefix) => name.startsWith(prefix));
const current: string[] = pr.labels
  .map((label: { name: string }) => label.name)
  .filter(managed);

for (const label of current.filter((name) => !summary.labels.includes(name))) {
  gh("-X", "DELETE", `repos/${repo}/issues/${number}/labels/${encodeURIComponent(label)}`);
}
const toAdd = summary.labels.filter((name) => !current.includes(name));
if (toAdd.length > 0) {
  gh(
    "-X", "POST", `repos/${repo}/issues/${number}/labels`,
    ...toAdd.flatMap((name) => ["-f", `labels[]=${name}`]),
  );
}
