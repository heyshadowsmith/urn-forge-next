import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkContractFiles } from "../contract/check-set.ts";
import { coreModel } from "../model/normalize.ts";
import { type ContractWithFeatures, coverageLines, factsOf, featureProblemLines } from "../scenarios/domains.ts";
import { contractsIn } from "../shell/contract-files.ts";
import { featuresIn } from "../shell/feature-files.ts";
import { commandModel } from "../shell/own-contracts.ts";
import { judgeDomains } from "../shell/commands.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));
const CONTRACT = join(FOLDER, "command-line.contract.yaml");
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: FOLDER, encoding: "utf8" }).trim();

const commandDomain = (): ContractWithFeatures => {
  const model = commandModel();
  const byUrn = new Map([coreModel(), model].map((each) => [each.contract.urn, each]));
  const own = { contract: CONTRACT, model, byUrn };
  return { ...own, features: featuresIn(join(FOLDER, "command-line.features"), factsOf(own)) };
};

test("the command-line contract passes the check with no problem and no warning", () => {
  assert.deepEqual(Object.values(checkContractFiles(contractsIn([CONTRACT]).files)).flat(), []);
});

test("each operation of the command-line contract has a feature file with no problem and no gap", () => {
  const domain = commandDomain();
  assert.deepEqual([...featureProblemLines([domain]), ...coverageLines([domain])], []);
  assert.deepEqual(domain.features.flatMap(({ read }) => (read.feature === undefined ? [] : [String(read.feature.name)])).sort(), Object.keys(domain.model.operations).sort());
});

test("the commands pass the scenarios of their contract, the property run and the mutation gate", async () => {
  assert.deepEqual((await judgeDomains([commandDomain()], { base: BRANCH_BASE })).errors, []);
});
