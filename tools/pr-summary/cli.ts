import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { classifier } from "../prisk/classify.ts";
import type { Surface } from "../prisk/config.ts";
import { gitAt, lines } from "../prisk/git.ts";
import { loadMap } from "../prisk/scan.ts";
import type { Report } from "../prisk/types.ts";
import { type Commit, type Config, type FileChange, summarize } from "./summarize.ts";

const [base, head, repo, number, reportPath] = process.argv.slice(2);
const config: Config = JSON.parse(readFileSync(new URL("config.json", import.meta.url), "utf8"));

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

const list = (text: string): string[] => text.split("\n").filter(Boolean);

const numstat = (text: string): FileChange[] =>
  list(text).map((line) => {
    const [added, deleted, path] = line.split("\t");
    return { path, added: added === "-" ? 0 : Number(added), deleted: deleted === "-" ? 0 : Number(deleted) };
  });

const mergeBase = git("merge-base", base, head).trim();

const commits: Commit[] = list(git("rev-list", "--reverse", "--no-merges", `${mergeBase}..${head}`)).map((sha) => ({
  sha,
  subject: git("log", "-1", "--format=%s", sha).trim(),
  body: git("log", "-1", "--format=%b", sha).trim(),
  files: numstat(git("show", "--numstat", "--format=", "--no-renames", sha)),
}));

const repoGit = gitAt(process.cwd());
const { map } = loadMap(repoGit, mergeBase, head);
const classify = classifier(map, lines(repoGit.run("ls-tree", "-r", "--name-only", head)), (path) => repoGit.show(head, path));
const surfaceOf = (path: string): Surface => classify.surface(path).surface;

const risk: Report | undefined = reportPath !== undefined && existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, "utf8")) : undefined;

process.stdout.write(JSON.stringify(summarize(commits, config, { repo, number: Number(number) }, surfaceOf, risk, map.bands)));
