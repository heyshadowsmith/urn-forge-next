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
  assert.deepEqual(c.surface("tools/risk-scan/scan.ts"), { surface: "config", matched: true });
  assert.equal(c.tier("tools/risk-scan/scan.ts").tier, 5);
  assert.equal(c.tier("tools/pr-prep/risk-scan.ts").tier, 5);
  assert.equal(c.surface("tools/risk-scan/units.test.ts").surface, "test");
  assert.equal(c.surface("risk-map.yml").surface, "config");
});

test("the files that pick the tests, check the standing reason and run the scan on GitHub are tier 5 config", () => {
  for (const path of ["tools/pr-prep/affected-tests.ts", "tools/pr-prep/standing.ts", "tools/pr-prep/risk-report.ts", "tools/pr-prep/pr-prep.contract.yaml", "tools/pr-prep/pr-prep.generated.ts", ".github/workflows/risk.yml"]) {
    assert.deepEqual(c.surface(path), { surface: "config", matched: true }, path);
    assert.equal(c.tier(path).tier, 5, path);
  }
  assert.equal(c.surface("tools/pr-prep/affected-tests.test.ts").surface, "test");
});

test("agent instructions and the files AGENTS.md imports are instructions", () => {
  assert.equal(c.surface(".claude/skills/pr-prep/SKILL.md").surface, "instruction");
  assert.equal(c.surface("AGENTS.md").surface, "instruction");
  assert.equal(c.surface(".agents/skills/pr-prep/SKILL.md").surface, "instruction");
  assert.equal(c.surface(".agents/agents/knowledge-manager.md").surface, "instruction");
});

test("tooling is build, prose is docs, lockfiles are deps", () => {
  assert.equal(c.surface("tools/pr-summary/summarize.ts").surface, "build");
  assert.equal(c.surface(".github/workflows/base.yml").surface, "build");
  assert.equal(c.surface("tools/README.md").surface, "docs");
  assert.equal(c.surface("package-lock.json").surface, "deps");
});

test("product fixtures are tests, and the rest of the product is code", () => {
  assert.equal(c.surface("products/urn-smith/fixtures/test-contract-set/math.contract.yaml").surface, "test");
  assert.equal(c.surface("products/urn-smith/fixtures/test-contract-set/money.contract.yaml").surface, "test");
  assert.equal(c.surface("products/urn-smith/src/cli.ts").surface, "code");
});

test("the tests and the feature files of the product are tests", () => {
  assert.equal(c.surface("products/urn-smith/src/cli.test.ts").surface, "test");
  assert.equal(c.surface("products/urn-smith/src/contracts/core.features/add.feature").surface, "test");
  assert.equal(c.surface("products/urn-smith/src/contracts/core.features/README.md").surface, "docs");
});

test("golden model snapshots are tests, and their READMEs are docs", () => {
  assert.equal(c.surface("products/urn-smith/snapshots/urn-smith/core.model.json").surface, "test");
  assert.equal(c.surface("products/urn-smith/snapshots/examples/invoice-management.model.json").surface, "test");
  assert.equal(c.surface("products/urn-smith/snapshots/README.md").surface, "docs");
});

test("the example contracts are tests, and their READMEs are docs", () => {
  assert.equal(c.surface("examples/account-management.contract.yaml").surface, "test");
  assert.equal(c.surface("examples/README.md").surface, "docs");
});

test("generated files are code at tier 1, and the agent's core file keeps the default tier", () => {
  for (const path of ["products/urn-smith/src/contracts/core.generated.ts", "products/urn-smith/src/contracts/case-folding.generated.ts", "products/urn-smith/src/contracts/core_generated.go"]) {
    assert.equal(c.surface(path).surface, "code", path);
    assert.equal(c.tier(path).tier, 1, path);
  }
  assert.equal(c.tier("products/urn-smith/src/contracts/core.implementation.ts").tier, 3);
  assert.equal(c.tier("products/urn-smith/src/emit/typescript/emit.ts").tier, 3);
});

test("the license files are docs, at the root and in the product", () => {
  assert.equal(c.surface("LICENSE").surface, "docs");
  assert.equal(c.surface("products/urn-smith/LICENSE").surface, "docs");
});

test("the contracts of the language, their scenarios, the docs and the decision records are tier 4, and the product code keeps tier 3", () => {
  for (const path of [
    "products/urn-smith/src/contracts/core.contract.yaml",
    "products/urn-smith/src/contracts/contract-checking.contract.yaml",
    "products/urn-smith/src/contracts/scenario-checking.contract.yaml",
    "products/urn-smith/src/contracts/core.features/README.md",
    "products/docs/domain-contracts.md",
    "products/urn-smith/decisions/0059-read-each-number-of-a-scenario-exactly.md",
    "knowledge/decisions/0019-every-why-is-an-answer-the-human-picked.md",
  ]) assert.equal(c.tier(path).tier, 4, path);
  assert.equal(c.tier("products/urn-smith/src/contracts/core.implementation.ts").tier, 3);
  assert.equal(c.tier("products/urn-smith/src/contracts/core.generated.ts").tier, 1);
  assert.equal(c.tier("knowledge/risk-scan.md").tier, 1);
});
