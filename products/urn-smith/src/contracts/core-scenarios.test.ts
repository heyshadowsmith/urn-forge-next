import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { coreModel } from "../model/normalize.ts";
import { coverageLines } from "../scenarios/coverage.ts";
import { type ContractWithFeatures, featuresIn, partsOf } from "../scenarios/folder.ts";
import { scenarioRunLines } from "../scenarios/run.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" }).trim();
const FEATURES = join(FOLDER, "core.features");

const INLINE = ["if", "has", "variant", "make", "apply"];
const FUNCTIONS = ["reduce", "reaches"];

const coreDomain = (): ContractWithFeatures => {
  const model = coreModel();
  const byUrn = new Map([[model.contract.urn, model]]);
  return { contract: join(FOLDER, "core.contract.yaml"), model, byUrn, features: featuresIn(FEATURES, partsOf(model, byUrn)) };
};

test("the contract path that each problem of the scenarios prints is a file", () => {
  assert.ok(existsSync(coreDomain().contract), coreDomain().contract);
});

const handWritten = (): string[] =>
  Object.entries(coreModel().operations)
    .filter(([name, operation]) => operation.body === "none" && !INLINE.includes(name) && !FUNCTIONS.includes(name))
    .map(([name]) => name)
    .sort();

test("the core has a feature file for each primitive of its implementation that takes no function", () => {
  assert.equal(handWritten().length, 30);
  assert.deepEqual(
    readdirSync(FEATURES)
      .filter((file) => file.endsWith(".feature"))
      .map((file) => file.replace(/\.feature$/u, ""))
      .sort(),
    handWritten(),
  );
});

test("the core passes its scenarios, the property run and the mutation gate", async () => {
  assert.deepEqual(await scenarioRunLines([coreDomain()], true, BRANCH_BASE), []);
});

test("the coverage of the core lacks only the inline forms, the primitives that take a function, fail, which gives no output, and the compiled bodies that check no rule", () => {
  const model = coreModel();
  const gaps = new Set(coverageLines([coreDomain()]).flatMap((line) => /#\/operations\/([a-z0-9-]+)/u.exec(line)?.[1] ?? []));
  const checks = new Set(Object.values(model.rules).map((rule) => rule.check));
  const compiled = Object.entries(model.operations)
    .filter(([, operation]) => operation.body !== "none" && !checks.has(operation.urn))
    .map(([name]) => name);
  assert.deepEqual([...gaps].sort(), [...INLINE, ...FUNCTIONS, "fail", ...compiled].sort());
});
