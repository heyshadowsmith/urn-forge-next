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
  assert.equal(c.surface("products/urn-smith/src/shell/cli.ts").surface, "code");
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

const SHIPPED = "products/urn-smith/src/contracts/";
const builtCopies = paths.filter((path) => /^tools\/[^/]+\/[^/]+\.ts$/u.test(path) && !path.endsWith(".test.ts") && paths.includes(`${SHIPPED}${path.slice(path.lastIndexOf("/") + 1)}`));

test("the copies of the core that the build writes into each tool are generated files at tier 1", () => {
  const names = (tool: string): string[] => builtCopies.filter((path) => path.startsWith(`tools/${tool}/`)).map((path) => path.slice(path.lastIndexOf("/") + 1));
  assert.deepEqual(names("risk-scan"), ["case-folding.generated.ts", "core.generated.ts", "core.implementation.ts", "i-regexp.ts", "runtime.ts", "time-zone-data.generated.ts", "tz-version.ts"]);
  for (const tool of new Set(paths.flatMap((path) => /^tools\/([^/]+)\/[^/]+\.contract\.yaml$/u.exec(path)?.[1] ?? []))) assert.deepEqual(names(tool), names("risk-scan"), tool);
  for (const path of builtCopies) assert.equal(c.tier(path).tier, 1, path);
});

test("each other script and contract of the risk tool stays at tier 5", () => {
  const own = paths.filter((path) => path.startsWith("tools/risk-scan/") && !builtCopies.includes(path));
  assert.ok(own.includes("tools/risk-scan/risk-scan.generated.ts"));
  assert.ok(own.includes("tools/risk-scan/risk-scan.implementation.ts"));
  for (const path of own) assert.equal(c.tier(path).tier, 5, path);
});

test("a file with the name of a copy keeps its tier in a different place", () => {
  assert.equal(c.tier("products/urn-smith/src/contracts/runtime.ts").tier, 3);
  assert.equal(c.tier("tools/runtime.ts").tier, 2);
  assert.equal(c.tier("tools/risk-scan/inner/runtime.ts").tier, 5);
  assert.equal(c.tier("tools/pr-prep/settings.ts").tier, 2);
});

test("the license files are docs, at the root and in the product", () => {
  assert.equal(c.surface("LICENSE").surface, "docs");
  assert.equal(c.surface("products/urn-smith/LICENSE").surface, "docs");
});
