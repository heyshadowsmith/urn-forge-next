import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("check-commits.ts", import.meta.url));
const MODULES = fileURLToPath(new URL("../../node_modules", import.meta.url));
const SCRIPTS = ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"];
const MARKDOWN_SCRIPTS = ["lint:markdown", "lint:prose", "build:sites"];

interface Branch {
  commit: (message: string, files: Record<string, string>) => string;
  check: () => { status: number | null; output: string; ran: string[] };
  coverage: () => string;
}

const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_") && name !== "NODE_TEST_CONTEXT" && name !== "PR_PREP_NO_CACHE" && name !== "GITHUB_STEP_SUMMARY"));

const withBranch = (use: (branch: Branch) => void): void => {
  const dir = mkdtempSync(join(tmpdir(), "check-commits-"));
  const log = join(dir, ".git", "ran.log");
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
  const commit = (message: string, files: Record<string, string>): string => {
    for (const [path, text] of Object.entries(files)) writeFileSync(join(dir, path), text);
    git("add", ".");
    git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message);
    return git("rev-parse", "HEAD");
  };
  try {
    git("init", "-q", "-b", "main");
    symlinkSync(MODULES, join(dir, "node_modules"));
    const scripts = Object.fromEntries(SCRIPTS.map((name) => [name, `${name === "test" ? "node --test a.test.mjs && " : ""}test ! -e broken && echo ${name} >> ${log}`]));
    const manifest = { name: "t", version: "1.0.0", private: true, scripts };
    commit("chore: start", {
      ".gitignore": "node_modules\n",
      "a.test.mjs": 'import { test } from "node:test";\ntest("a", () => {});\n',
      "commitlint.config.mjs": 'export default { rules: { "type-empty": [2, "never"] } };\n',
      "package.json": JSON.stringify(manifest),
      "package-lock.json": JSON.stringify({ name: "t", version: "1.0.0", lockfileVersion: 3, packages: { "": { name: "t", version: "1.0.0" } } }),
    });
    git("switch", "-q", "-c", "topic");
    use({
      commit,
      check: () => {
        writeFileSync(log, "");
        const { status, stdout, stderr } = spawnSync(process.execPath, [CLI, "main", "topic"], { cwd: dir, encoding: "utf8", env });
        return { status, output: stdout + stderr, ran: readFileSync(log, "utf8").split("\n").filter(Boolean) };
      },
      coverage: () => join(dir, ".git", "pr-prep-cache", `${git("rev-parse", "HEAD^{tree}")}.lcov.info`),
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test("the scripts run once, on the finished code, however many commits the branch has", () => {
  withBranch(({ commit, check, coverage }) => {
    commit("feat: one", { "one.ts": "", broken: "" });
    rmSync(join(coverage(), "../../..", "broken"));
    commit("feat: two", { "two.ts": "", "README.md": "# T\n" });
    const first = check();
    assert.equal(first.status, 0, first.output);
    assert.deepEqual(first.ran, SCRIPTS);
    assert.ok(existsSync(coverage()));
    assert.deepEqual(check().ran, []);
  });
});

test("a failure of the finished code fails the check", () => {
  withBranch(({ commit, check }) => {
    commit("feat: one", { "one.ts": "", broken: "" });
    const { status, output } = check();
    assert.equal(status, 1);
    assert.match(output, /### test\n/u);
  });
});

test("the message of each commit is checked", () => {
  withBranch(({ commit, check }) => {
    const bad = commit("no type", { "one.ts": "" });
    commit("feat: two", { "two.ts": "" });
    const { status, output } = check();
    assert.equal(status, 1);
    assert.ok(output.includes(`### ${bad.slice(0, 7)} message\n`), output);
  });
});

test("a commit of only Markdown after a pass runs only the scripts that read Markdown, and keeps the coverage", () => {
  withBranch(({ commit, check, coverage }) => {
    commit("feat: one", { "one.ts": "" });
    assert.deepEqual(check().ran, SCRIPTS);
    commit("docs: link", { "README.md": "# T\n" });
    const linked = check();
    assert.equal(linked.status, 0, linked.output);
    assert.deepEqual(linked.ran, MARKDOWN_SCRIPTS);
    assert.ok(existsSync(coverage()));
    commit("fix: three", { "three.ts": "" });
    assert.deepEqual(check().ran, SCRIPTS);
  });
});

test("a branch of only Markdown runs only the scripts that read Markdown", () => {
  withBranch(({ commit, check }) => {
    commit("docs: one", { "README.md": "# T\n" });
    assert.deepEqual(check().ran, MARKDOWN_SCRIPTS);
  });
});
