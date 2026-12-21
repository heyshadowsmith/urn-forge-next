import { gitignoreMatcher } from "../risk-scan/globs.ts";
import type { Effect } from "../risk-scan/message.ts";
import type { DocsMap } from "./config.ts";
import * as v from "valibot";
import * as docs from "./docs-check.generated.ts";
import { dirOf, targetsOf, type Failure, type Index } from "./tree.ts";

export interface PrCommit {
  sha: string;
  effect: Effect | undefined;
  docsUnchanged: boolean;
  decisions: string[];
  paths: string[];
}

export interface PrChange {
  path: string;
  status: "A" | "M" | "D";
}

export const checkPr = (commits: PrCommit[], changes: PrChange[], index: Index, map: DocsMap): Failure[] => {
  const changedDocs = changes.filter((c) => c.status !== "D" && c.path.endsWith(".md") && index.files.has(c.path)).map((c) => c.path);
  const triggers = gitignoreMatcher(map.decisions.triggers);
  const facts = {
    commits: commits.map((c) => ({ sha: c.sha, ...(c.effect === undefined ? {} : { effect: c.effect }), "docs-unchanged": c.docsUnchanged, decisions: c.decisions })),
    drift: map.drift.map((entry) => {
      const matches = gitignoreMatcher(entry.paths);
      const docsMatch = entry.docs === undefined ? undefined : gitignoreMatcher(entry.docs);
      return {
        ...(entry.docs === undefined ? {} : { docs: entry.docs }),
        "docs-changed": docsMatch !== undefined && changes.some((c) => docsMatch(c.path)),
        matches: commits.map((c) => ({ sha: c.sha, paths: c.paths.filter(matches) })),
      };
    }),
    linked: [...new Set(changedDocs.flatMap((doc) => [...targetsOf(index, doc)]))].sort(),
    records: index.docs.filter((path) => index.isDecision(path) && dirOf(path) === index.decisionsDir).map((path) => path.slice(index.decisionsDir.length + 1, index.decisionsDir.length + 5)),
    "decisions-dir": map.decisions.dir,
    triggered: commits.map((c) => ({ sha: c.sha, paths: c.paths.filter(triggers) })),
    recorded: changes.some((c) => c.status !== "D" && index.isDecision(c.path) && dirOf(c.path) === index.decisionsDir),
  };
  return docs.prProblems(v.parse(docs.PrFactsSchema, facts)).map((problem) => ({ rule: String(problem.rule), path: problem.path, message: problem.message }));
};
