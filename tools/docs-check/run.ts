import { gitAt, lines } from "../risk-scan/git.ts";
import { declaredEffect, parseMessage, trailerValues } from "../risk-scan/message.ts";
import { settingsText } from "../risk-scan/settings.ts";
import { ConfigError, parseDocsMap } from "./config.ts";
import { checkPr, type PrChange, type PrCommit } from "./pr.ts";
import { checkTree, indexTree, sortFailures, type Failure } from "./tree.ts";

export const OUTPUTS = ["risk-scan-report.json", "docs-report.json", "coverage/", "coverage/lcov.info", "**/.vitepress/dist", "node_modules/**"];

export interface Report {
  schema_version: 1;
  mode: string;
  base: string | null;
  head: string;
  failures: Failure[];
}

export interface RunInput {
  cwd: string;
  head: string;
  base?: string;
}

export const run = (input: RunInput): Report => {
  const git = gitAt(input.cwd);
  const head = git.run("rev-parse", input.head).trim();
  const configPath = "docs-map.yml";
  const mergeBase = input.base === undefined ? undefined : git.run("merge-base", input.base, head).trim();
  const text = settingsText(git, mergeBase, head, configPath);
  if (text === undefined) throw new ConfigError(`${configPath} was not found`);
  const rules = parseDocsMap(text);
  const address = parseDocsMap(git.show(head, configPath) ?? text)["repo-url"];
  const map = address === undefined ? rules : { ...rules, "repo-url": address };
  const tree = { paths: lines(git.run("ls-tree", "-r", "--name-only", head)), read: (path: string) => git.show(head, path) };
  const index = indexTree(tree, map, OUTPUTS);
  const failures = checkTree(tree, map, index);
  if (mergeBase !== undefined) {
    const commits: PrCommit[] = lines(git.run("rev-list", "--reverse", "--no-merges", `${mergeBase}..${head}`)).map((sha) => {
      const message = parseMessage(git.run("log", "-1", "--format=%B", sha));
      return {
        sha,
        effect: declaredEffect(message),
        docsUnchanged: trailerValues(message, "Docs").includes("unchanged"),
        decisions: trailerValues(message, "Decision"),
        paths: lines(git.run("diff-tree", "--no-commit-id", "-r", "--name-only", "--no-renames", sha)),
      };
    });
    const changes: PrChange[] = lines(git.run("diff", "--name-status", "--no-renames", mergeBase, head)).map((line) => {
      const [status, path] = line.split("\t");
      return { path, status: status as PrChange["status"] };
    });
    failures.push(...checkPr(commits, changes, index, map));
  }
  return { schema_version: 1, mode: map.mode, base: mergeBase ?? null, head, failures: sortFailures(failures) };
};
