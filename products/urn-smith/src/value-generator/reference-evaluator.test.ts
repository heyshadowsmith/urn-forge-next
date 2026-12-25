import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { camel } from "../emit/typescript/part-name.ts";
import type { OperationModel, ValueModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { built, contractsIn, implementationsOf, loaded, modelsOf, removeBuilt, ROOT, same, scopeOf, SETS } from "../shell/agreement.ts";
import { evaluateCheck, evaluateGuard, type Evaluated, refusalsOf } from "./reference-evaluator.ts";
import { propertyInputsOf, seeded } from "./value-generator.ts";

const INPUTS = 60;

after(removeBuilt);

interface Agreement {
  parts: number;
  compared: number;
  disagreements: string[];
}

const agreement = async (out: string, scope: "all" | "own" | "core"): Promise<Agreement> => {
  const { ask, byUrn, checker, emitted, given, inScope, moduleOf } = await loaded(out);
  let parts = 0;
  let compared = 0;
  const disagreements: string[] = [];
  const compare = (urn: string, input: ValueModel, answer: Evaluated, evaluated: Evaluated | undefined): void => {
    if (evaluated === undefined) return;
    compared += 1;
    if (!same(answer, evaluated)) disagreements.push(`${urn} ${JSON.stringify(input)}: emitted ${JSON.stringify(answer)}, evaluated ${JSON.stringify(evaluated)}`);
  };
  for (const model of inScope(scope)) {
    const module = moduleOf(model.contract.domain);
    for (const [name, operation] of Object.entries(model.operations) as [string, OperationModel][]) {
      const inCore = model.contract.urn === "urn:urn-smith:core";
      const guarded = operation.outputs.some((output) => typeof output.when === "object");
      if (!inCore && !guarded) continue;
      parts += 1;
      for (const input of propertyInputsOf(byUrn, operation.input, checker, seeded(operation.urn), INPUTS).inputs) {
        if (inCore) {
          compare(operation.urn, input, emitted(() => (module[camel(name)] as (value: unknown) => unknown)(given(input))), evaluateCheck(byUrn, operation, input));
        }
        if (guarded) {
          const picker = module[`${camel(name)}OutputName`] as (value: unknown) => unknown;
          compare(`${operation.urn}#guard`, input, emitted(() => picker(given(input))), evaluateGuard(byUrn, operation, input, ask));
        }
      }
    }
  }
  return { parts, compared, disagreements };
};

const results = new Map<string, Promise<Agreement>>();

const ofSet = (name: string, contracts: string[]): Promise<Agreement> => {
  const known = results.get(name);
  if (known !== undefined) return known;
  const fresh = agreement(built(contracts), scopeOf(name));
  results.set(name, fresh);
  return fresh;
};

for (const [name, contracts] of SETS) {
  test(`the reference evaluator gives the answer of the emitted code for each check of the core and each condition in ${name}`, async () => {
    const { parts, compared, disagreements } = await ofSet(name, contracts);
    assert.deepEqual(disagreements, []);
    assert.ok(parts === 0 || implementationsOf(contracts).length === 0 || compared > 0, "no answer was compared");
  });
}

test("the checks of the core and the conditions of each contract are compared on many inputs", async () => {
  let total = 0;
  for (const [name, contracts] of SETS) total += (await ofSet(name, contracts)).compared;
  assert.ok(total >= 1500, `only ${String(total)} answers were compared`);
});

test("a broken check of the rule minimum in the emitted code disagrees with the reference evaluator", async () => {
  const out = built(contractsIn(join(ROOT, "examples")));
  const path = join(out, "core.generated.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace(/(export function atLeastBoundCheck\(input: [^)]*\): boolean \{\n {2}return )(.*);/u, "$1input.bound.compare(input.value) >= 0;");
  assert.notEqual(broken, text, "the check of the rule minimum is not where the test expects it");
  writeFileSync(path, broken);
  const { disagreements } = await agreement(out, "core");
  assert.ok(
    disagreements.some((line) => line.startsWith("urn:urn-smith:core:operation:at-least-bound-check ")),
    disagreements.join("\n"),
  );
});

test("the reference evaluator checks each object of the core, and skips none", () => {
  const model = coreModel();
  const byUrn = new Map([[model.contract.urn, model]]);
  const objects = Object.values(model.definitions).filter(({ kind, typeParameters }) => kind === "object" && Object.keys(typeParameters).length === 0);
  assert.ok(objects.length > 0);
  for (const { urn, properties = {} } of objects) {
    const required = Object.values(properties).filter((property) => property.required);
    const refused = refusalsOf(byUrn, { ref: urn, arguments: {} }, { map: {} });
    assert.equal(refused?.filter(({ rule }) => rule === "urn:urn-smith:core:rule:required-properties").length, required.length, urn);
  }
});

test("the reference evaluator gives no answer for a rule of a contract when nothing answers its check", () => {
  const { byUrn } = modelsOf(built(contractsIn(join(ROOT, "products/urn-smith/fixtures/edges"))));
  const type = { ref: "urn:acme:edges:definition:range", arguments: {} };
  const value: ValueModel = { map: { low: { decimal: "2" }, high: { decimal: "1" } } };
  assert.equal(refusalsOf(byUrn, type, value), undefined);
  assert.deepEqual(refusalsOf(byUrn, type, value, () => false), [{ rule: "urn:acme:edges:rule:ordered", path: [] }]);
});
