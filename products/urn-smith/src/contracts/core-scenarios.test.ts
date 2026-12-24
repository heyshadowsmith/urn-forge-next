import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { coreModel } from "../model/normalize.ts";
import { coverageLines } from "../scenarios/coverage.ts";
import { type ContractWithFeatures, partsOf } from "../scenarios/domains.ts";
import { featuresIn } from "../shell/feature-files.ts";
import { scenarioRunLines } from "../shell/run.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" }).trim();
const FEATURES = join(FOLDER, "core.features");

const coreDomain = (): ContractWithFeatures => {
  const model = coreModel();
  const byUrn = new Map([[model.contract.urn, model]]);
  return { contract: join(FOLDER, "core.contract.yaml"), model, byUrn, features: featuresIn(FEATURES, partsOf(model, byUrn), model) };
};

test("the contract path that each problem of the scenarios prints is a file", () => {
  assert.ok(existsSync(coreDomain().contract), coreDomain().contract);
});

test("the core has a feature file for each of its operations", () => {
  const operations = Object.keys(coreModel().operations).sort();
  assert.equal(operations.length, 27);
  assert.deepEqual(
    readdirSync(FEATURES)
      .filter((file) => file.endsWith(".feature"))
      .map((file) => file.replace(/\.feature$/u, ""))
      .sort(),
    operations,
  );
});

test("the core passes its scenarios, the property run and the mutation gate", async () => {
  assert.deepEqual(await scenarioRunLines([coreDomain()], true, BRANCH_BASE), []);
});

test("the features of the core cover each of its operations", () => {
  assert.deepEqual(coverageLines([coreDomain()]), []);
});
