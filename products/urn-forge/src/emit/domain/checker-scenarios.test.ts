import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkingModel, coreModel } from "../../model/normalize.ts";
import { type Domain, featuresIn, partsOf } from "../../scenarios/folder.ts";
import { scenarioRunLines } from "../../scenarios/run.ts";

const FOLDER = fileURLToPath(new URL(".", import.meta.url));

const checkerDomain = (): Domain => {
  const model = checkingModel();
  const byUrn = new Map([coreModel(), model].map((each) => [each.contract.urn, each]));
  return { contract: join(FOLDER, "contract-checking.contract.yaml"), model, byUrn, features: featuresIn(join(FOLDER, "contract-checking.features"), partsOf(model, byUrn)) };
};

test("the checker passes its scenarios", async () => {
  assert.deepEqual(await scenarioRunLines([checkerDomain()], false), []);
});

test("each rule of the checker that one file can break has a scenario that it refuses and one that its check accepts", () => {
  const model = checkingModel();
  const domain = checkerDomain();
  const scenarios = domain.features.flatMap(({ read }) => read.feature?.scenarios ?? []);
  const refused = new Set(scenarios.flatMap(({ then }) => (then.kind === "value-refused" ? [then.rule] : [])));
  const accepted = new Set(scenarios.flatMap(({ when, then }) => (when.kind === "run" && then.kind === "output" ? [when.operation] : [])));
  const compiled = Object.values(model.rules).filter((rule) => model.operations[rule.check.slice(rule.check.lastIndexOf(":") + 1)]?.body !== "none");
  assert.equal(compiled.length, 10);
  for (const rule of compiled) {
    assert.ok(refused.has(rule.urn), rule.urn);
    assert.ok(accepted.has(rule.check), rule.check);
  }
});
