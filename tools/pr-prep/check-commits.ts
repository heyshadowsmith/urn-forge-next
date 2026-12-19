import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { checksOfCommit, markdownInCodeCommit } from "./commit-rules.ts";
import { cacheKey, pool, readCache, writeCache, type Result } from "./tree-cache.ts";

const SCRIPTS = ["test", "lint", "lint:markdown", "lint:prose", "build"];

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

const pathsOf = (sha: string): string[] => git("diff-tree", "--no-commit-id", "--name-only", "-r", sha).split("\n").filter(Boolean);

const checkFiles = (sha: string): Result => {
  const subject = git("log", "-1", "--format=%s", sha);
  const paths = pathsOf(sha);
  const markdown = markdownInCodeCommit(subject, paths);
  return {
    check: "files",
    ok: markdown.length === 0,
    output: `Only docs and instruction commits may change Markdown. Move these files to their own commit:\n${markdown.join("\n")}`,
  };
};

const checkMessage = (sha: string): Promise<Result> =>
  run(process.cwd(), "message", "npx", ["--no", "commitlint"], git("log", "-1", "--format=%B", sha));

const active = new Set<string>();
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.on(signal, () => {
    for (const dir of active) spawnSync("git", ["worktree", "remove", "--force", dir]);
    process.exit(130);
  });
}

const checkTree = async (sha: string, checks: string[]): Promise<Result[]> => {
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
    for (const name of checks.filter((script) => script in scripts)) results.push(await run(dir, name, "npm", ["run", name]));
    return results;
  } finally {
    git("worktree", "remove", "--force", dir);
    active.delete(dir);
  }
};

const cacheDir = process.env.PR_PREP_NO_CACHE ? undefined : join(resolve(git("rev-parse", "--git-common-dir")), "pr-prep-cache");
const jobs = Number(process.env.PR_PREP_JOBS) || Math.max(1, Math.floor(availableParallelism() / 2));

const commits = git("rev-list", "--reverse", `${base}..${head}`).split("\n").filter(Boolean);
const trees = new Map<string, string>(commits.map((sha) => [sha, git("rev-parse", `${sha}^{tree}`)]));
const checks = new Map<string, string[]>(commits.map((sha) => [sha, checksOfCommit(pathsOf(sha))]));
const keyOf = (sha: string): string => cacheKey(trees.get(sha)!, process.version, checks.get(sha)!);

const cached = new Map<string, Result[]>();
const pending: string[] = [];
for (const sha of commits) {
  const key = keyOf(sha);
  const hit = cacheDir === undefined ? undefined : readCache(cacheDir, key);
  if (hit !== undefined) cached.set(key, hit);
  else if (!pending.some((other) => keyOf(other) === key)) pending.push(sha);
}

const built = await pool(pending, jobs, async (sha) => {
  const results = await checkTree(sha, checks.get(sha)!);
  if (cacheDir !== undefined) writeCache(cacheDir, keyOf(sha), results);
  return results;
});
pending.forEach((sha, index) => cached.set(keyOf(sha), built[index]));
const messages = await pool(commits, jobs, checkMessage);

const columns = ["files", "install", "message", ...SCRIPTS];
const lines = [
  `| Commit | ${columns.join(" | ")} |`,
  `|---|${columns.map(() => ":-:").join("|")}|`,
];
const failures: string[] = [];
let reused = 0;

commits.forEach((sha, index) => {
  const subject = git("log", "-1", "--format=%s", sha);
  const tree = cached.get(keyOf(sha)) ?? [];
  if (!pending.includes(sha)) reused++;
  const results = [checkFiles(sha), ...(tree.length > 0 ? [messages[index]] : []), ...tree];
  const cell = (check: string): string => {
    const result = results.find((r) => r.check === check);
    if (result === undefined) return "—";
    return result.ok ? "✅" : "❌";
  };
  lines.push(`| \`${sha.slice(0, 7)}\` ${subject} | ${columns.map(cell).join(" | ")} |`);
  for (const result of results.filter((r) => !r.ok)) {
    failures.push(`### ${sha.slice(0, 7)} ${result.check}\n\n\`\`\`\n${result.output.trim().split("\n").slice(-30).join("\n")}\n\`\`\``);
  }
});

const note = `${commits.length} commits, ${reused} with a tree that already passed, ${jobs} at a time.`;
const report = [...lines, "", note, "", ...failures].join("\n");
process.stdout.write(`${report}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
process.exit(failures.length > 0 ? 1 : 0);
