import { join } from "node:path";
import { coverageFile } from "./tree-cache.ts";

export interface RiskVerdict {
  verdict: string;
}

export const riskReportFile = (gitDir: string, sha: string): string => join(gitDir, "pr-prep-risk", `${sha}.json`);

export const savedCoverage = (cacheDir: string, tree: string, exists: (path: string) => boolean): string | undefined => {
  const path = coverageFile(cacheDir, tree);
  return exists(path) ? path : undefined;
};
