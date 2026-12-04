import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { markdownInCodeCommit } from "./commit-rules.ts";

interface Result {
  check: string;
  ok: boolean;
  output: string;
}

const SCRIPTS = ["test", "lint", "lint:markdown", "lint:prose", "build"];

const [base, head] = process.argv.slice(2);

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8" }).trim();

const run = (cwd: string, check: string, command: string, args: string[], input?: string): Result => {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", input });
  return {
    check,
    ok: result.status === 0,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  };
};

const checkFiles = (sha: string): Result => {
  const subject = git("log", "-1", "--format=%s", sha);
  const paths = git("diff-tree", "--no-commit-id", "--name-only", "-r", sha).split("\n").filter(Boolean);
  const markdown = markdownInCodeCommit(subject, paths);
  return {
    check: "files",
    ok: markdown.length === 0,
    output: `Only docs and instruction commits may change Markdown. Move these files to their own commit:\n${markdown.join("\n")}`,
  };
};

const checkBuild = (sha: string): Result[] => {
  const dir = mkdtempSync(join(tmpdir(), "pr-prep-"));
  git("worktree", "add", "--detach", "--quiet", dir, sha);
  try {
    const manifest = join(dir, "package.json");
    if (!existsSync(manifest)) return [];
    const install = run(dir, "install", "npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]);
    if (!install.ok) return [install];
    const message = git("log", "-1", "--format=%B", sha);
    const scripts: Record<string, string> = JSON.parse(readFileSync(manifest, "utf8")).scripts ?? {};
    return [
      install,
      run(dir, "message", "npx", ["--no", "commitlint"], message),
      ...SCRIPTS.filter((name) => name in scripts).map((name) =>
        run(dir, name, "npm", ["run", name]),
      ),
    ];
  } finally {
    git("worktree", "remove", "--force", dir);
  }
};

const checkCommit = (sha: string): Result[] => [checkFiles(sha), ...checkBuild(sha)];

const commits = git("rev-list", "--reverse", `${base}..${head}`).split("\n").filter(Boolean);
const columns = ["files", "install", "message", ...SCRIPTS];
const lines = [
  `| Commit | ${columns.join(" | ")} |`,
  `|---|${columns.map(() => ":-:").join("|")}|`,
];
const failures: string[] = [];

for (const sha of commits) {
  const subject = git("log", "-1", "--format=%s", sha);
  const results = checkCommit(sha);
  const cell = (check: string): string => {
    const result = results.find((r) => r.check === check);
    if (result === undefined) return "—";
    return result.ok ? "✅" : "❌";
  };
  lines.push(`| \`${sha.slice(0, 7)}\` ${subject} | ${columns.map(cell).join(" | ")} |`);
  for (const result of results.filter((r) => !r.ok)) {
    failures.push(`### ${sha.slice(0, 7)} ${result.check}\n\n\`\`\`\n${result.output.trim().split("\n").slice(-30).join("\n")}\n\`\`\``);
  }
}

const report = [...lines, "", ...failures].join("\n");
process.stdout.write(`${report}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
process.exit(failures.length > 0 ? 1 : 0);
