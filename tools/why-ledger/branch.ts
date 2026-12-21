import { execFileSync } from "node:child_process";
import { posix } from "node:path";
import { parseDocsMap } from "../docs-check/config.ts";
import { addedLinesBySection, checkMessage, checkReasons, type Problem } from "./check.ts";
import type { Answer } from "./ledger.ts";

const RECORD = /^\d{4}-[a-z0-9-]+\.md$/;

export const recordDirs = (docsMap: string | undefined): string[] => {
  if (docsMap === undefined) return ["knowledge/decisions"];
  const map = parseDocsMap(docsMap);
  return [map.decisions.dir, ...(map.decisions.dirs ?? [])];
};

export interface BranchProblem extends Problem {
  commit: string;
}

export const checkBranch = (cwd: string, base: string, head: string, ledger: Answer[]): BranchProblem[] => {
  const git = (...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  const show = (ref: string, path: string): string | undefined => {
    try {
      return git("show", `${ref}:${path}`);
    } catch {
      return undefined;
    }
  };
  const published = new Set(git("log", "--remotes", "--format=%B%x00").split("\0").map((message) => message.trim()).filter(Boolean));
  const commits = git("rev-list", "--reverse", "--no-merges", `${base}..${head}`).split("\n").filter(Boolean);
  const problems: BranchProblem[] = [];
  for (const sha of commits) {
    const message = git("log", "-1", "--format=%B", sha);
    if (published.has(message.trim())) continue;
    for (const problem of checkMessage(message, ledger)) problems.push({ ...problem, commit: sha });
    const dirs = recordDirs(show(sha, "docs-map.yml"));
    const records = git("diff-tree", "--no-commit-id", "-r", "--name-status", "--find-renames", "--diff-filter=AMR", sha)
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split("\t"))
      .map((fields) => ({ path: fields[fields.length - 1]!, from: fields[1]! }))
      .filter(({ path }) => dirs.includes(posix.dirname(path)) && RECORD.test(posix.basename(path)));
    for (const { path, from } of records) {
      const after = show(sha, path) ?? "";
      for (const problem of checkReasons(path, addedLinesBySection(show(`${sha}^`, from), after), ledger)) problems.push({ ...problem, commit: sha });
    }
  }
  return problems;
};

export const branchMessages = (cwd: string, base: string, head: string): string[] => {
  try {
    return execFileSync("git", ["log", "--no-merges", "--format=%B%x00", `${base}..${head}`], { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] })
      .split("\0")
      .map((message) => message.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
};

export const describe = (problems: BranchProblem[]): string =>
  problems.map((problem) => `- ${problem.commit.slice(0, 7)} ${problem.rule}: ${problem.message}`).join("\n");
