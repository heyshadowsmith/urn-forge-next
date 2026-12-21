import { join } from "node:path";
import * as v from "valibot";
import { STANDING_DECISION } from "../why-ledger/check.ts";
import { canUseStandingReason, ScoredBranchSchema } from "./pr-prep.generated.ts";
import { coverageFile } from "./tree-cache.ts";

export interface RiskVerdict {
  verdict: string;
}

export const riskReportFile = (gitDir: string, sha: string): string => join(gitDir, "pr-prep-risk", `${sha}.json`);

export const standingProblem = (standing: boolean, report: RiskVerdict | undefined): string | undefined => {
  const branch = { "follows-standing-reason": standing, ...(report === undefined ? {} : { verdict: report.verdict }) };
  if (canUseStandingReason(v.parse(ScoredBranchSchema, branch))) return undefined;
  if (report === undefined) return `The branch follows the standing reason of decision ${STANDING_DECISION}, but it has no risk report, so it cannot show that it scores auto.\n`;
  return `The branch follows the standing reason of decision ${STANDING_DECISION}, but the risk scan scores it ${report.verdict}, not auto. Ask the human why each commit matters.\n`;
};

export const savedCoverage = (cacheDir: string, tree: string, exists: (path: string) => boolean): string | undefined => {
  const path = coverageFile(cacheDir, tree);
  return exists(path) ? path : undefined;
};
