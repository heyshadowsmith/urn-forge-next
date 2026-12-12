import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { classifier } from "./classify.ts";
import { parseRiskMap } from "./config.ts";

const root = new URL("../../", import.meta.url);
const map = parseRiskMap(readFileSync(new URL("risk-map.yml", root), "utf8"));
const paths = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
const c = classifier(map, paths, (path) => readFileSync(new URL(path, root), "utf8"));

test("the repository's risk map validates", () => {
  assert.equal(map.rollout, "shadow");
});

test("every tracked file matches a Surface rule", () => {
  assert.deepEqual(paths.filter((path) => !c.surface(path).matched), []);
});

test("the risk tool and its map are Tier 5 config, and its tests are tests", () => {
  assert.deepEqual(c.surface("tools/prisk/scan.ts"), { surface: "config", matched: true });
  assert.equal(c.tier("tools/prisk/scan.ts").tier, 5);
  assert.equal(c.surface("tools/prisk/units.test.ts").surface, "test");
  assert.equal(c.surface("risk-map.yml").surface, "config");
});

test("agent instructions and the files AGENTS.md imports are instructions", () => {
  assert.equal(c.surface(".claude/skills/pr-prep/SKILL.md").surface, "instruction");
  assert.equal(c.surface("AGENTS.md").surface, "instruction");
  assert.equal(c.surface(".agents/skills/pr-prep/SKILL.md").surface, "instruction");
  assert.equal(c.surface(".agents/agents/knowledge-manager.md").surface, "instruction");
});

test("tooling is build, prose is docs, lockfiles are deps", () => {
  assert.equal(c.surface("tools/pr-summary/summarize.ts").surface, "build");
  assert.equal(c.surface(".github/workflows/commits.yml").surface, "build");
  assert.equal(c.surface("tools/README.md").surface, "docs");
  assert.equal(c.surface("package-lock.json").surface, "deps");
});

test("product fixtures are tests, and the rest of the product is code", () => {
  assert.equal(c.surface("products/urn-forge/fixtures/schema/valid.domain-contract.yaml").surface, "test");
  assert.equal(c.surface("products/urn-forge/fixtures/referential/lifecycle.domain-contract.yaml").surface, "test");
  assert.equal(c.surface("products/urn-forge/contracts/invoice.domain-contract.yaml").surface, "code");
  assert.equal(c.surface("products/urn-forge/src/validate.ts").surface, "code");
});

test("golden IR snapshots are tests, and their READMEs are docs", () => {
  assert.equal(c.surface("products/urn-forge/snapshots/invoice.ir.json").surface, "test");
  assert.equal(c.surface("products/urn-forge/snapshots/urnforge/parser.ir.json").surface, "test");
  assert.equal(c.surface("products/urn-forge/snapshots/README.md").surface, "docs");
});

test("the example contracts are tests, and their READMEs are docs", () => {
  assert.equal(c.surface("examples/account-management.contract.yaml").surface, "test");
  assert.equal(c.surface("examples/README.md").surface, "docs");
});

test("generated files are code at tier 1, and the agent's core file keeps the default tier", () => {
  for (const path of ["products/urn-forge/src/load/parser.gen.ts", "products/urn-forge/src/load/parser.core.gen.ts", "products/urn-forge/src/load/parser_gen.go"]) {
    assert.equal(c.surface(path).surface, "code", path);
    assert.equal(c.tier(path).tier, 1, path);
  }
  assert.equal(c.tier("products/urn-forge/src/load/parser.core.ts").tier, 3);
  assert.equal(c.tier("products/urn-forge/src/emit/ts/emit.ts").tier, 3);
});
