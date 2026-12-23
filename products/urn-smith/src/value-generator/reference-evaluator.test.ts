import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { camel } from "../emit/typescript/names.ts";
import type { OperationModel, ValueModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { built, contractsIn, loaded, modelsOf, removeBuilt, ROOT, same, scopeOf, SETS } from "./agreement.ts";
import { evaluable, evaluateGuard, evaluateOperation, type Evaluated, refusalsOf } from "./reference-evaluator.ts";
import { propertyInputsOf, seeded } from "./value-generator.ts";

const INPUTS = 25;

after(removeBuilt);

interface Agreement {
  bodies: number;
  compared: number;
  disagreements: string[];
}

const WITH_FUNCTIONS = ["reduce", "reaches"];
const INLINE = ["if", "has", "variant", "make", "apply"];

const agreement = async (out: string, scope: "all" | "own" | "core"): Promise<Agreement> => {
  const { byUrn, checker, emitted, given, inScope, moduleOf } = await loaded(out);
  let bodies = 0;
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
      const inCore = operation.body === "none" && model.contract.urn === "urn:urn-smith:core" && ![...WITH_FUNCTIONS, ...INLINE].includes(name);
      const answered = operation.body !== "none" || inCore;
      const guarded = operation.outputs.some((output) => typeof output.when === "object");
      if (!answered && !guarded) continue;
      if (answered) bodies += 1;
      if (!evaluable(byUrn, operation)) continue;
      for (const input of propertyInputsOf(byUrn, operation.input, checker, seeded(operation.urn), INPUTS)) {
        if (answered) {
          compare(operation.urn, input, emitted(() => (module[camel(name)] as (value: unknown) => unknown)(given(input))), evaluateOperation(byUrn, operation, input));
        }
        if (guarded) {
          const picker = module[`${camel(name)}OutputName`] as (value: unknown) => unknown;
          compare(`${operation.urn}#guard`, input, emitted(() => picker(given(input))), evaluateGuard(byUrn, operation, input));
        }
      }
    }
  }
  return { bodies, compared, disagreements };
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
  test(`the reference evaluator gives the answer of the emitted code for each body and each operation of the core in ${name}`, async () => {
    const { bodies, compared, disagreements } = await ofSet(name, contracts);
    assert.deepEqual(disagreements, []);
    assert.ok(bodies === 0 || compared > 0, "no body was compared");
  });
}

test("the bodies of the examples, the core and each contract of URN Smith are compared on many inputs", async () => {
  let total = 0;
  for (const [name, contracts] of SETS) total += (await ofSet(name, contracts)).compared;
  assert.ok(total >= 1500, `only ${String(total)} answers were compared`);
});

test("a broken check of the rule minimum in the emitted code disagrees with the reference evaluator", async () => {
  const out = built(contractsIn(join(ROOT, "examples")));
  const path = join(out, "core.generated.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace(/(export function atLeastBoundCheck\(input: [^)]*\): boolean \{\n {2}return )(.*);/u, "$1atLeast({ left: input.bound, right: input.value });");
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

const CALLS_THE_IMPLEMENTATION = `contract:
  namespace: acme
  domain: doubling
  version: 1.0.0
  description: Doubles a number
  intent: Holds a body that calls an operation with no body
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  number:
    description: One number
    intent: Holds the number to double
    type: object
    type-parameters: none
    properties:
      value: decimal
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - value
rules: none
operations:
  double:
    description: The number times 2
    intent: Leaves the work to the implementation
    type-parameters: none
    input: urn:acme:doubling:definition:number
    outputs:
      - result:
          value: decimal
          rules: none
          when: always
    rules: none
    body: none
  is-doubled:
    description: True when the number is its own double
    intent: Calls the implementation from a body
    type-parameters: none
    input: urn:acme:doubling:definition:number
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
    body:
      urn:urn-smith:core:operation:equals:
        left:
          path: input.value
        right:
          urn:acme:doubling:operation:double:
            value:
              path: input.value
`;

test("a body that calls an operation of the implementation is not evaluable", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-doubling-"));
  try {
    const contract = join(folder, "doubling.contract.yaml");
    writeFileSync(contract, CALLS_THE_IMPLEMENTATION);
    const { models, byUrn } = modelsOf(built([contract]));
    const isDoubled = models.find((model) => model.contract.domain === "doubling")?.operations["is-doubled"];
    assert.ok(isDoubled !== undefined && isDoubled.body !== "none");
    assert.equal(evaluable(byUrn, isDoubled), false);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
