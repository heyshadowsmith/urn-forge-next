import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { parseDocsMap } from "./config.ts";
import { createRepo, type Files, type Repo } from "../risk-scan/fixture.ts";
import { MARKER, readReport, serialize } from "./report.ts";
import { run } from "./run.ts";

const CLI = new URL("./cli.ts", import.meta.url).pathname;
const repos: Repo[] = [];
after(() => repos.forEach((r) => r.remove()));

const MAP = `version: 1
mode: shadow
sites: []
decisions: { dir: decisions, triggers: [/rules.yml] }
readme_optional: []
unlisted: []
drift:
  - paths: [/tool/**, "!*.md"]
  - paths: [/app/**, "!*.md"]
    docs: [/guide/**]
duplicates: { min_words: 8, exempt: [] }
`;

const BASE: Files = {
  "docs-map.yml": MAP,
  "rules.yml": "a: 1\n",
  "tool/main.ts": "export const a = 1;\n",
  "notes.md": "# Notes\n\nSee [the tool](tool/main.ts).\n",
  "app/x.ts": "export {};\n",
  "guide/a.md": "# A\n",
};

const message = (header: string, trailers: string[]): string => `${header}\n\nWhy.\n\n${trailers.join("\n")}`;

const prRepo = (commits: { files: Files; message: string }[], map = MAP): Repo => {
  const repo = createRepo();
  repos.push(repo);
  repo.commit({ ...BASE, "docs-map.yml": map }, message("chore: start", ["Effect: none"]));
  repo.branch("pr");
  for (const c of commits) repo.commit(c.files, c.message);
  return repo;
};

const rules = (repo: Repo): string[] =>
  run({ cwd: repo.dir, base: "main", head: "pr" }).failures.filter((f) => ["drift", "decision-needed"].includes(f.rule)).map((f) => `${f.rule} ${f.path}`);

test("a behavior change needs a doc that links it", () => {
  const change = { files: { "tool/main.ts": "export const a = 2;\n" }, message: message("fix: change a", ["Effect: modify"]) };
  assert.deepEqual(rules(prRepo([change])), ["drift tool/main.ts"]);
  assert.deepEqual(rules(prRepo([change, { files: { "notes.md": "# Notes\n\nSee [the tool](tool/main.ts), now 2.\n" }, message: message("docs: note it", ["Effect: none"]) }])), []);
  assert.deepEqual(rules(prRepo([{ ...change, message: message("fix: change a", ["Effect: modify", "Docs: unchanged"]) }])), []);
  assert.deepEqual(rules(prRepo([{ ...change, message: message("refactor: tidy a", ["Effect: none"]) }])), []);
});

test("a drift entry with docs needs a change under those docs", () => {
  const change = { files: { "app/x.ts": "export const x = 1;\n" }, message: message("feat: add x", ["Effect: additive"]) };
  assert.deepEqual(rules(prRepo([change])), ["drift app/x.ts"]);
  assert.deepEqual(rules(prRepo([{ files: { ...change.files, "guide/b.md": "# B\n" }, message: change.message }])), []);
});

test("a rule change needs a decision record, read from the merge base", () => {
  const change = { files: { "rules.yml": "a: 2\n" }, message: message("feat: change the rules", ["Effect: modify"]) };
  assert.deepEqual(rules(prRepo([change])), ["decision-needed decisions"]);
  const record = "# 0001: Change\n\nStatus: accepted\n\n## Context\n\nA.\n\n## Decision\n\nB.\n\n## Consequences\n\nC.\n";
  const follows = { files: change.files, message: message("feat: change the rules", ["Effect: modify", "Decision: 0001"]) };
  assert.deepEqual(rules(prRepo([follows])), ["decision-needed decisions"]);
  const withRecord = prRepo([{ files: { "decisions/0001-change.md": record }, message: message("docs: record it", ["Effect: none"]) }]);
  withRecord.branch("next");
  withRecord.commit(follows.files, follows.message);
  assert.deepEqual(run({ cwd: withRecord.dir, base: "pr", head: "next" }).failures.filter((f) => f.rule === "decision-needed"), []);
  assert.deepEqual(rules(prRepo([{ files: { ...change.files, "decisions/0001-change.md": record }, message: change.message }])), []);
  assert.deepEqual(rules(prRepo([change, { files: { "docs-map.yml": MAP.replace("[/rules.yml]", "[]") }, message: message("feat: loosen", ["Effect: modify", "Docs: unchanged"]) }])), ["decision-needed decisions"]);
});

test("the CLI writes the report, passes in shadow mode and fails when enforced", () => {
  const change = { files: { "tool/main.ts": "export const a = 2;\n" }, message: message("fix: change a", ["Effect: modify"]) };
  const shadow = prRepo([change]);
  const ok = spawnSync(process.execPath, [CLI, "--base", "main", "--head", "pr", "--out", "r.json", "--comment", "c.md"], { cwd: shadow.dir, encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  const failures = JSON.parse(readFileSync(join(shadow.dir, "r.json"), "utf8")).failures.length;
  assert.ok(failures > 1);
  assert.ok(ok.stdout.startsWith(`${MARKER}\n**Docs: \`${failures} problems\`.**`));
  assert.ok(ok.stdout.includes("Shadow mode"));
  assert.equal(readFileSync(join(shadow.dir, "c.md"), "utf8"), ok.stdout);
  const enforced = prRepo([change], MAP.replace("mode: shadow", "mode: enforce"));
  assert.equal(spawnSync(process.execPath, [CLI, "--base", "main", "--head", "pr"], { cwd: enforced.dir }).status, 1);
  const clean = createRepo();
  repos.push(clean);
  clean.commit(
    { "docs-map.yml": MAP.replace("mode: shadow", "mode: enforce"), "README.md": "# R\n\nThe repository holds one file.\n\n## Contents\n\n- [`docs-map.yml`](docs-map.yml) sets the rules.\n" },
    message("chore: start", ["Effect: none"]),
  );
  clean.branch("pr");
  const passing = spawnSync(process.execPath, [CLI, "--head", "pr"], { cwd: clean.dir, encoding: "utf8" });
  assert.equal(passing.status, 0);
  assert.ok(passing.stdout.includes("**Docs: `ok`.**"));
});

test("a docs map with an unknown, missing or wrong setting is refused, and the message names the setting as the file writes it", () => {
  const refused = (text: string): string => {
    try {
      parseDocsMap(text);
    } catch (error) {
      return (error as Error).message;
    }
    return "";
  };
  assert.equal(refused(MAP), "");
  assert.match(refused(`${MAP}extra: 1\n`), /\/extra Must not be here/);
  assert.match(refused(`${MAP}extra_key: 1\n`), /\/extra_key /);
  assert.match(refused(MAP.replace("min_words", "min-words")), /\/duplicates\/min-words /);
  assert.match(refused(MAP.replace("min_words: 8", "min_words: 0")), /\/duplicates\/min_words /);
  assert.match(refused(MAP.replace("sites: []", "sites: [5]")), /\/sites\/0 /);
  assert.match(refused(MAP.replace("sites: []\n", "")), /sites/);
  assert.match(refused(MAP.replace("mode: shadow", "mode: loud")), /\/mode /);
  assert.match(refused(`${MAP}repo_url: https://github.com/o/r/\n`), /\/repo_url /);
  assert.match(refused(`${MAP}vendored_dropped: ["/a/*.md"]\n`), /\/vendored_dropped\/0 /);
});

test("a pull request can change the address of the repository, and no other setting", () => {
  const at = (owner: string): string => `${MAP}repo_url: https://github.com/${owner}/r\n`;
  const record = (owner: string): Files => ({ "decisions/0001-a.md": `# 0001: A\n\nStatus: accepted\n\nDate: 2026-01-01\n\nPR: [#1](https://github.com/${owner}/r/pull/1)\n` });
  const lineOfPr = (files: Files): string[] => run({ cwd: prRepo([{ files, message: message("docs: move", ["Effect: none"]) }], at("old")).dir, base: "main", head: "pr" }).failures.flatMap(({ message: text }) => (text.includes("needs a \"PR:") ? [text] : []));
  assert.deepEqual(lineOfPr({ "docs-map.yml": at("new"), ...record("new") }), []);
  assert.match(lineOfPr({ "docs-map.yml": at("new"), ...record("old") }).join(), /github\.com\/new\/r/);
  assert.match(lineOfPr({ "docs-map.yml": MAP, ...record("new") }).join(), /github\.com\/old\/r/);
  const loosened = { files: { "docs-map.yml": at("new").replace("/tool/**", "/none/**"), "tool/main.ts": "export const a = 2;\n" }, message: message("fix: change a", ["Effect: modify"]) };
  assert.deepEqual(rules(prRepo([loosened], at("old"))), ["drift tool/main.ts"]);
});

test("the report reads back as it was written, and a report with other fields is refused", () => {
  const repo = prRepo([{ files: { "tool/main.ts": "export const a = 2;\n" }, message: message("feat: a", ["Effect: modify"]) }]);
  for (const base of ["main", undefined]) {
    const written = run({ cwd: repo.dir, head: "pr", ...(base === undefined ? {} : { base }) });
    const read = readReport(serialize(written));
    assert.equal(read.base, written.base ?? undefined);
    assert.deepEqual(read.failures.map(({ path, message: text }) => ({ path, text })), written.failures.map(({ path, message: text }) => ({ path, text })));
    assert.throws(() => readReport(serialize({ ...written, mode: "loud" })));
  }
});

test("a missing or broken docs map exits with 3", () => {
  const broken = prRepo([], "version: 2\n");
  const bad = spawnSync(process.execPath, [CLI, "--head", "pr"], { cwd: broken.dir, encoding: "utf8" });
  assert.equal(bad.status, 3);
  assert.ok(bad.stderr.startsWith("docs-map.yml fails its schema"));
  assert.ok(spawnSync(process.execPath, [CLI, "--head", "nope"], { cwd: broken.dir, encoding: "utf8" }).stderr.startsWith("docs-check failed: "));
  const yaml = prRepo([], "a: [\n");
  assert.ok(spawnSync(process.execPath, [CLI, "--head", "pr"], { cwd: yaml.dir, encoding: "utf8" }).stderr.startsWith("docs-map.yml is not valid YAML"));
  const none = createRepo();
  repos.push(none);
  none.commit({ "a.md": "# A\n" }, "docs: a");
  assert.equal(spawnSync(process.execPath, [CLI], { cwd: none.dir, encoding: "utf8" }).stderr, "docs-map.yml was not found\n");
});
