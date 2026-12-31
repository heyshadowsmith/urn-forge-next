import "../full-checks.ts";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { checksOfFiles } from "./commit-rules.ts";
import { cacheKey, coverageFile, readCache, withCoverage, writeCache, type Result } from "./tree-cache.ts";

const [base, head] = process.argv.slice(2);

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8" }).trim();

const run = (cwd: string, check: string, command: string, args: string[], input?: string): Promise<Result> =>
  new Promise((done) => {
    const child = spawn(command, args, { cwd });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", (error) => done({ check, ok: false, output: `${output}${error.message}` }));
    child.on("close", (status) => done({ check, ok: status === 0, output }));
    child.stdin.end(input ?? "");
  });

const changedPaths = (from: string, to: string): string[] => git("diff", "--name-only", "--no-renames", from, to).split("\n").filter(Boolean);

const checkMessage = (sha: string): Promise<Result> =>
  run(process.cwd(), "message", "npx", ["--no", "commitlint"], git("log", "-1", "--format=%B", sha));

const active = new Set<string>();
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.on(signal, () => {
    for (const dir of active) spawnSync("git", ["worktree", "remove", "--force", dir]);
    process.exit(130);
  });
}

const runScript = async (dir: string, name: string, script: string, lcov: string | undefined): Promise<Result> => {
  const covered = name === "test" && lcov !== undefined ? withCoverage(script, lcov) : undefined;
  if (covered === undefined || lcov === undefined) return run(dir, name, "npm", ["run", name]);
  mkdirSync(dirname(lcov), { recursive: true });
  const result = await run(dir, name, "sh", ["-c", covered]);
  if (!result.ok) rmSync(lcov, { force: true });
  return result;
};

const checkTree = async (sha: string, checks: string[], lcov: string | undefined): Promise<Result[]> => {
  const dir = mkdtempSync(join(tmpdir(), "pr-prep-"));
  git("worktree", "add", "--detach", "--quiet", dir, sha);
  active.add(dir);
  try {
    const manifest = join(dir, "package.json");
    if (!existsSync(manifest)) return [];
    const install = await run(dir, "install", "npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]);
    if (!install.ok) return [install];
    const scripts: Record<string, string> = JSON.parse(readFileSync(manifest, "utf8")).scripts ?? {};
    const results = [install];
    for (const name of checks.filter((script) => script in scripts)) results.push(await runScript(dir, name, scripts[name] ?? "", lcov));
    return results;
  } finally {
    git("worktree", "remove", "--force", dir);
    active.delete(dir);
  }
};

const cacheDir = process.env.PR_PREP_NO_CACHE ? undefined : join(resolve(git("rev-parse", "--git-common-dir")), "pr-prep-cache");

const sha = git("rev-parse", "--verify", `${head}^{commit}`);
const mergeBase = git("merge-base", base, sha);
const commits = git("rev-list", "--reverse", `${mergeBase}..${sha}`).split("\n").filter(Boolean);

const testScript = (JSON.parse(git("show", `${sha}:package.json`)) as { scripts?: Record<string, string> }).scripts?.test ?? "";
const covered = withCoverage(testScript, "") !== undefined;
const treeOf = (commit: string): string => git("rev-parse", `${commit}^{tree}`);

const passed = (commit: string, checks: string[]): Result[] | undefined => {
  if (cacheDir === undefined) return undefined;
  const tree = treeOf(commit);
  if (covered && checks.includes("test") && !existsSync(coverageFile(cacheDir, tree))) return undefined;
  return readCache(cacheDir, cacheKey(tree, process.version, checks));
};

const allChecks = checksOfFiles(changedPaths(mergeBase, sha));
const earlier = commits
  .slice(0, -1)
  .reverse()
  .find((commit) => passed(commit, allChecks) !== undefined);
const checks = earlier === undefined ? allChecks : checksOfFiles(changedPaths(earlier, sha));
const lcov = cacheDir !== undefined && covered && allChecks.includes("test") ? coverageFile(cacheDir, treeOf(sha)) : undefined;

const checkHead = async (): Promise<Result[]> => {
  const results = await checkTree(sha, checks, checks.includes("test") ? lcov : undefined);
  if (cacheDir === undefined) return results;
  writeCache(cacheDir, cacheKey(treeOf(sha), process.version, checks), results);
  if (earlier !== undefined && lcov !== undefined && !checks.includes("test")) copyFileSync(coverageFile(cacheDir, treeOf(earlier)), lcov);
  return results;
};

const cached = passed(sha, allChecks) ?? passed(sha, checks);
const [tree, messages] = await Promise.all([cached ?? checkHead(), Promise.all(commits.map(checkMessage))]);

const mark = (result: Result): string => (result.ok ? "✅" : "❌");
const failureOf = (title: string, result: Result): string[] => (result.ok ? [] : [`### ${title}\n\n\`\`\`\n${result.output.trim().split("\n").slice(-30).join("\n")}\n\`\`\``]);

const failures = [
  ...tree.flatMap((result) => failureOf(result.check, result)),
  ...messages.flatMap((result, index) => failureOf(`${commits[index]!.slice(0, 7)} message`, result)),
];
const reuse = [
  ...(cached === undefined ? [] : ["This tree already passed."]),
  ...(earlier === undefined ? [] : [`Commit ${earlier.slice(0, 7)} passed every script, so the head runs only what changed after it.`]),
];
const report = [
  `The finished code, at \`${sha.slice(0, 7)}\`:`,
  "",
  "| Check | Result |",
  "|---|:-:|",
  ...tree.map((result) => `| ${result.check} | ${mark(result)} |`),
  "",
  "| Commit | Message |",
  "|---|:-:|",
  ...commits.map((commit, index) => `| \`${commit.slice(0, 7)}\` ${git("log", "-1", "--format=%s", commit)} | ${mark(messages[index]!)} |`),
  "",
  ...reuse,
  ...failures,
].join("\n");
process.stdout.write(`${report}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
process.exit(failures.length > 0 ? 1 : 0);
