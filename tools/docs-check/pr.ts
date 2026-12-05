import { gitignoreMatcher } from "../prisk/globs.ts";
import type { Effect } from "../prisk/message.ts";
import type { DocsMap } from "./config.ts";
import { dirOf, targetsOf, type Failure, type Index } from "./tree.ts";

export interface PrCommit {
  sha: string;
  effect: Effect | undefined;
  docsUnchanged: boolean;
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
  const triggered = [...new Set(commits.filter(behaves).flatMap((commit) => commit.paths.filter(triggers)))].sort();
  const recorded = changes.some((c) => c.status !== "D" && index.isDecision(c.path));
  if (triggered.length > 0 && !recorded) {
    failures.push({
      rule: "decision-needed",
      path: map.decisions.dir,
      message: `${triggered.map((p) => `\`${p}\``).join(", ")} changed how the repository works, so the PR needs a new or updated decision record in \`${map.decisions.dir}\``,
    });
  }
  return failures;
};
