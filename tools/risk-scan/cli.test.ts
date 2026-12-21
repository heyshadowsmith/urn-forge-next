import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { createRepo, lcov, SECTION_4_CONFIG, type Repo } from "./fixture.ts";
import { MARKER } from "./report.ts";

const CLI = new URL("./cli.ts", import.meta.url).pathname;
const repos: Repo[] = [];
after(() => repos.forEach((r) => r.remove()));

const repoWith = (config: string, files: Record<string, string>, message: string): Repo => {
  const repo = createRepo();
  repos.push(repo);
  repo.commit({ "risk-map.yml": config, "services/orders/a.ts": "export const a = 1;\n" }, "chore: start\n\nWhy.\n\nEffect: none");
  repo.branch("pr");
  repo.commit(files, message);
  return repo;
};

const riskScan = (repo: Repo, ...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { cwd: repo.dir, encoding: "utf8" });

test("the CLI writes the report and the comment, and passes in shadow mode", () => {
  const repo = repoWith(SECTION_4_CONFIG, { "services/orders/a.ts": "export const a = 2;\n" }, "fix: change a\n\nWhy.\n\nEffect: modify");
  writeFileSync(join(repo.dir, "lcov.info"), lcov({ "services/orders/a.ts": { hit: [], miss: [1] } }));
  writeFileSync(join(repo.dir, "body.md"), "");
  writeFileSync(join(repo.dir, "prs.txt"), "1 2\n");
  const result = riskScan(repo, "scan", "--base", "main", "--head", "pr", "--coverage", "lcov.info", "--suite", "passed", "--pr-body", "body.md", "--open-prs", "prs.txt", "--out", "r.json", "--comment", "c.md");
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.startsWith(MARKER));
  assert.equal(readFileSync(join(repo.dir, "c.md"), "utf8"), result.stdout);
  assert.equal(JSON.parse(readFileSync(join(repo.dir, "r.json"), "utf8")).rollout, "shadow");
});

test("outside shadow mode the CLI exits with the verdict's code", () => {
  const repo = repoWith(`rollout: bands\n${SECTION_4_CONFIG}`, { "services/orders/a.ts": "export const a = 2;\n" }, "fix: change a");
  const result = riskScan(repo, "scan", "--base", "main", "--head", "pr", "--coverage", "missing.info", "--suite", "failed");
  assert.equal(result.status, 2);
  assert.equal(JSON.parse(readFileSync(join(repo.dir, "risk-scan-report.json"), "utf8")).verdict, "invalid");
});

test("bad usage and a bad risk map exit with 3", () => {
  const repo = repoWith("version: 2\n", { "a.md": "x\n" }, "docs: add a\n\nWhy.\n\nEffect: none");
  assert.equal(riskScan(repo, "scan", "--base", "main").status, 3);
  const bad = riskScan(repo, "scan", "--base", "main", "--head", "pr");
  assert.equal(bad.status, 3);
  assert.ok(bad.stderr.length > 0);
  assert.equal(riskScan(repo, "scan", "--base", "main", "--head", "nope").stderr.startsWith("risk-scan failed: "), true);
});
