import { gitignoreMatcher } from "../prisk/globs.ts";
import type { Effect } from "../prisk/message.ts";
import type { DocsMap } from "./config.ts";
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

const ancestors = (path: string): string[] => {
  const out: string[] = [];
  for (let dir = dirOf(path); dir !== ""; dir = dirOf(dir)) out.push(dir);
  return out;
};

export const checkPr = (commits: PrCommit[], changes: PrChange[], index: Index, map: DocsMap): Failure[] => {
  const failures: Failure[] = [];
  const behaves = (commit: PrCommit): boolean => commit.effect !== "none";
  const changedDocs = changes.filter((c) => c.status !== "D" && c.path.endsWith(".md") && index.files.has(c.path)).map((c) => c.path);
  const covering = new Map<string, Set<string>>();
  for (const doc of changedDocs) covering.set(doc, targetsOf(index, doc));

  for (const entry of map.drift) {
    const matches = gitignoreMatcher(entry.paths);
    const docsMatch = entry.docs === undefined ? undefined : gitignoreMatcher(entry.docs);
    const reported = new Set<string>();
    for (const commit of commits) {
      if (!behaves(commit) || commit.docsUnchanged) continue;
      for (const path of commit.paths.filter(matches)) {
        if (reported.has(path)) continue;
        const wanted = new Set([path, ...ancestors(path)]);
        const ok = docsMatch !== undefined
          ? changes.some((c) => docsMatch(c.path))
          : changedDocs.some((doc) => [...(covering.get(doc) ?? [])].some((target) => wanted.has(target)));
        if (!ok) {
          reported.add(path);
          failures.push({
            rule: "drift",
            path,
            message: `changed in \`${commit.sha.slice(0, 7)}\` with Effect \`${commit.effect ?? "unknown"}\`, but no doc ${docsMatch !== undefined ? `under ${entry.docs!.map((d) => `\`${d}\``).join(", ")}` : "that links it"} changed; update the doc, or add a \`Docs: unchanged\` trailer if it is still true`,
          });
        }
      }
    }
  }

  const triggers = gitignoreMatcher(map.decisions.triggers);
  const records = new Set(index.docs.filter((path) => index.isDecision(path) && dirOf(path) === index.decisionsDir).map((path) => path.slice(index.decisionsDir.length + 1, index.decisionsDir.length + 5)));
  const unknown = [...new Set(commits.flatMap((commit) => commit.decisions.filter((number) => !records.has(number))))].sort();
  for (const number of unknown) {
    failures.push({ rule: "decision-needed", path: map.decisions.dir, message: `a \`Decision: ${number}\` trailer names a record that does not exist in \`${map.decisions.dir}\`` });
  }
  const follows = (commit: PrCommit): boolean => commit.decisions.length > 0;
  const triggered = [...new Set(commits.filter((commit) => behaves(commit) && !follows(commit)).flatMap((commit) => commit.paths.filter(triggers)))].sort();
  const recorded = changes.some((c) => c.status !== "D" && index.isDecision(c.path) && dirOf(c.path) === index.decisionsDir);
  if (triggered.length > 0 && !recorded) {
    failures.push({
      rule: "decision-needed",
      path: map.decisions.dir,
      message: `${triggered.map((p) => `\`${p}\``).join(", ")} changed how the repository works, so the PR needs a new or updated decision record in \`${map.decisions.dir}\`, or a \`Decision: NNNN\` trailer on each commit that follows an existing record`,
    });
  }
  return failures;
};
