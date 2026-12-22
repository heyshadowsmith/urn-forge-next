import { existsSync, readFileSync } from "node:fs";
import { githubApi } from "../github-retry/gh.ts";
import { branchMessages } from "../why-ledger/branch.ts";
import { followsStanding } from "../why-ledger/check.ts";
import { standingProblem, type RiskVerdict } from "./risk-report.ts";

const [repo, base, head, reportPath] = process.argv.slice(2);
if (repo === undefined || base === undefined || head === undefined || reportPath === undefined) {
  process.stderr.write("usage: standing.ts <owner/repo> <base> <head> <report>\n");
  process.exit(2);
}

const messages = branchMessages(process.cwd(), base, head);
const report = existsSync(reportPath) ? (JSON.parse(readFileSync(reportPath, "utf8")) as RiskVerdict) : undefined;
const problem = standingProblem(messages.some(followsStanding), report);
if (problem === undefined) process.exit(0);
process.stderr.write(problem);
githubApi(["-X", "POST", `repos/${repo}/statuses/${head}`, "-f", "state=failure", "-f", "context=risk-scan", "-f", "description=Follows decision 0038 but does not score auto"]);
process.exit(1);
