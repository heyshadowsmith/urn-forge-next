import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import type { DomainModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { checkingModel } from "../shell/own-contracts.ts";
import { type ContractWithFeatures, featureProblemLines, factsOf } from "../scenarios/domains.ts";
import { featuresIn } from "../shell/feature-files.ts";
import { judgeDomains } from "../shell/commands.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" }).trim();

const checkerDomain = (): ContractWithFeatures => {
  const model = checkingModel();
  const byUrn = new Map([coreModel(), model].map((each) => [each.contract.urn, each]));
  const own = { contract: join(FOLDER, "contract-checking.contract.yaml"), model, byUrn };
  return { ...own, features: featuresIn(join(FOLDER, "contract-checking.features"), factsOf(own)) };
};

test("the contract path that each problem of the scenarios prints is a file", () => {
  assert.ok(existsSync(checkerDomain().contract), checkerDomain().contract);
});

const LOAD = "urn:urn-smith:contract-checking:rule:readable-path";
const SET_INPUT = "urn:urn-smith:contract-checking:definition:set-check-input";
const inputOf = (model: DomainModel, check: string): string | undefined => {
  const input = model.operations[check.slice(check.lastIndexOf(":") + 1)]?.input;
  return input !== undefined && "ref" in input ? input.ref : undefined;
};

test("each feature file of the checker reads with no problems", () => {
  assert.deepEqual(featureProblemLines([checkerDomain()]), []);
});

test("the checker passes its scenarios, the property run and the mutation gate", async () => {
  assert.deepEqual((await judgeDomains([checkerDomain()], { base: BRANCH_BASE })).errors, []);
});

test("the check of each set rule has a scenario of a set that breaks the rule and one of a set that keeps it", () => {
  const model = checkingModel();
  const scenarios = checkerDomain().features.flatMap(({ read }) => read.feature?.scenarios ?? []);
  const results = (operation: string): Set<string> => new Set(scenarios.flatMap(({ when, then }) => (when.kind === "run" && when.operation === operation && then.kind === "output" ? [(then.expected ?? "").trim()] : [])));
  const set = Object.values(model.rules).filter((rule) => inputOf(model, rule.check) === SET_INPUT);
  assert.equal(set.length, 43);
  for (const rule of set) assert.deepEqual([...results(rule.check)].sort(), ["false", "true"], rule.check);
});

test("the load rule, which reads no value, has a scenario of a failed read and one of a read that worked", () => {
  const domain = checkerDomain();
  const outputs = domain.features
    .flatMap(({ read }) => read.feature?.scenarios ?? [])
    .flatMap(({ when, then }) => (when.kind === "run" && when.operation === `${LOAD}-check`.replace(":rule:", ":operation:") && then.kind === "output" ? [(then.expected ?? "").trim()] : []));
  assert.deepEqual(outputs.sort(), ["false", "true"]);
});

test("each rule of the checker that one file can break has a scenario that it refuses and one that its check accepts", () => {
  const model = checkingModel();
  const domain = checkerDomain();
  const scenarios = domain.features.flatMap(({ read }) => read.feature?.scenarios ?? []);
  const refused = new Set<string>(scenarios.flatMap(({ then }) => (then.kind === "value-refused" ? [then.rule] : [])));
  const accepted = new Set<string>(scenarios.flatMap(({ when, then }) => (when.kind === "run" && then.kind === "output" ? [when.operation] : [])));
  const single = Object.values(model.rules).filter((rule) => rule.urn !== LOAD && inputOf(model, rule.check) !== SET_INPUT);
  assert.equal(single.length, 10);
  for (const rule of single) {
    assert.ok(refused.has(rule.urn), rule.urn);
    assert.ok(accepted.has(rule.check), rule.check);
  }
});
