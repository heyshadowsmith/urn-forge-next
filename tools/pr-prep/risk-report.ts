import { join } from "node:path";
import { STANDING_DECISION } from "../why-ledger/check.ts";
import { coverageFile } from "./tree-cache.ts";

export interface RiskVerdict {
  verdict: string;
}

export const riskReportFile = (gitDir: string, sha: string): string => join(gitDir, "pr-prep-risk", `${sha}.json`);

export const riskProblem = (branch: string, sha: string, report: RiskVerdict | undefined, standing = false): string | undefined => {
  if (report === undefined) return `Branch ${branch} has no risk report for ${sha}. Run node tools/pr-prep/risk-scan.ts <base> ${branch}, then create the pull request.\n`;
  if (report.verdict === "invalid") return `The risk report of ${branch} is invalid. Fix the trailers, run the risk scan again, then create the pull request.\n`;
  if (standing && report.verdict !== "auto") return `Branch ${branch} follows the standing reason of decision ${STANDING_DECISION}, but the risk scan scores it ${report.verdict}, not auto. Ask the human why each commit matters, then create the pull request.\n`;
  return undefined;
};

export const savedCoverage = (cacheDir: string, tree: string, exists: (path: string) => boolean): string | undefined => {
  const path = coverageFile(cacheDir, tree);
  return exists(path) ? path : undefined;
};
