import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { coreModel } from "../model/normalize.ts";
import { type ContractWithFeatures, coverageLines, factsOf, featureProblemLines } from "../scenarios/domains.ts";
import { featuresIn } from "../shell/feature-files.ts";
import { scenarioModel } from "../shell/own-contracts.ts";
import { scenarioRunLines } from "../shell/run.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: FOLDER, encoding: "utf8" }).trim();

const scenarioDomain = (): ContractWithFeatures => {
  const model = scenarioModel();
  const byUrn = new Map([coreModel(), model].map((each) => [each.contract.urn, each]));
  const own = { contract: join(FOLDER, "scenario-checking.contract.yaml"), model, byUrn };
  return { ...own, features: featuresIn(join(FOLDER, "scenario-checking.features"), factsOf(own)) };
};

test("each feature file of the scenario checker reads with no problems, and each operation has one", () => {
  const domain = scenarioDomain();
  assert.deepEqual(featureProblemLines([domain]), []);
  assert.deepEqual(domain.features.flatMap(({ read }) => (read.feature === undefined ? [] : [String(read.feature.name)])).sort(), Object.keys(domain.model.operations).sort());
});

test("no output of the scenario checker, and no rule of it, is without a scenario", () => {
  assert.deepEqual(coverageLines([scenarioDomain()]), []);
});

test("the scenario checker passes its scenarios, the property run and the mutation gate", async () => {
  const lines = await scenarioRunLines([scenarioDomain()], true, BRANCH_BASE);
  assert.deepEqual(lines, []);
});
