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
import { implementationPresentRule } from "./scenario-checking.generated.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: FOLDER, encoding: "utf8" }).trim();
const WRITTEN = ["covered-condition-check", "covered-output-check", "covered-rule-check", "feature-in-text", "known-step-check", "plain-number-check", "problems-of-features", "waivers-in-file", "well-formed-waiver-check"];

const scenarioDomain = (): ContractWithFeatures => {
  const model = scenarioModel();
  const byUrn = new Map([coreModel(), model].map((each) => [each.contract.urn, each]));
  const own = { contract: join(FOLDER, "scenario-checking.contract.yaml"), model, byUrn };
  return { ...own, features: featuresIn(join(FOLDER, "scenario-checking.features"), factsOf(own)) };
};

test("each feature file of the scenario checker reads with no problems, and each written operation has one", () => {
  const domain = scenarioDomain();
  assert.deepEqual(featureProblemLines([domain]), []);
  assert.deepEqual(domain.features.flatMap(({ read }) => (read.feature === undefined ? [] : [String(read.feature.name)])).sort(), WRITTEN);
});

test("no output that a written operation gives is without a scenario", () => {
  const uncovered = coverageLines([scenarioDomain()]).filter((line) => WRITTEN.some((name) => line.includes(`/operations/${name}`)));
  assert.deepEqual(uncovered, []);
});

test("the scenario checker passes its scenarios, the property run and the mutation gate, and only its unwritten operations give a problem", async () => {
  const lines = await scenarioRunLines([scenarioDomain()], true, BRANCH_BASE);
  assert.deepEqual(lines.filter((line) => line.includes("error: breaks")), [`${join(FOLDER, "scenario-checking.implementation.ts")} error: breaks ${implementationPresentRule.urn}`], lines.join("\n"));
});
