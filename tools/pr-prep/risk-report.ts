import { join } from "node:path";
import { readReport } from "../risk-scan/report.ts";
import { coverageFile } from "./tree-cache.ts";

export const riskReportFile = (gitDir: string, sha: string): string => join(gitDir, "pr-prep-risk", `${sha}.json`);

export const reportVerdict = (text: string): string | undefined => {
  try {
    return readReport(text).verdict;
  } catch {
    return undefined;
  }
};

export const savedCoverage = (cacheDir: string, tree: string, exists: (path: string) => boolean): string | undefined => {
  const path = coverageFile(cacheDir, tree);
  return exists(path) ? path : undefined;
};
