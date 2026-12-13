import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { camel } from "../emit/domain/names.ts";
import type { BodyIr, OperationIr, TypeIr, ValueIr } from "../model/model.ts";
import { built, contractsIn, loaded, type Loaded, removeBuilt, ROOT, same, scopeOf, SETS } from "./agreement.ts";
import { evaluable, evaluateGuard, evaluateOperation, evaluateValue, type Evaluated } from "./evaluate.ts";
import { edgesOf, inputsOf } from "./generate.ts";

after(removeBuilt);

interface Suite {
  parts: number;
  cases: number;
  failures: string[];
}

const shown = (value: unknown): string => JSON.stringify(value);

const ruleCases = (loaded: Loaded, urn: string, type: TypeIr, report: (line: string) => void): number => {
  let cases = 0;
  for (const edge of edgesOf(loaded.byUrn, type, loaded.checker)) {
    const where = `${urn} ${edge.rule} ${shown(edge.path)}`;
    cases += 1;
    const accepted = loaded.parsed(type, edge.accepted);
    if (accepted?.ok === false) report(`${where}: the emitted code refuses ${shown(edge.accepted)} with ${shown(accepted.issues)}`);
    const evaluatedAccepted = evaluateValue(loaded.byUrn, type, edge.accepted);
    if (evaluatedAccepted?.ok === false) report(`${where}: the reference evaluator refuses ${shown(edge.accepted)} with ${shown(evaluatedAccepted.rules)}`);
    if (edge.refused === undefined) continue;
    cases += 1;
    const refused = loaded.parsed(type, edge.refused);
    const pathOf = (path: (string | number)[]): string => shown(path.map(String));
    if (refused?.ok === true || (refused !== undefined && !refused.issues.some((issue) => issue.rule === edge.rule && pathOf(issue.path) === pathOf(edge.path)))) {
      report(`${where}: the emitted code does not refuse ${shown(edge.refused)} by the rule at its path`);
    }
    const evaluatedRefused = evaluateValue(loaded.byUrn, type, edge.refused);
    if (evaluatedRefused !== undefined && (evaluatedRefused.ok || !evaluatedRefused.rules.includes(edge.rule))) {
      report(`${where}: the reference evaluator does not refuse ${shown(edge.refused)} by the rule`);
    }
  }
  return cases;
};

const operationCases = (loaded: Loaded, domain: string, name: string, operation: OperationIr, report: (line: string) => void): number => {
  const guards = operation.outputs.flatMap((output): BodyIr[] => (typeof output.when === "object" ? [output.when] : []));
  if ((operation.body === "none" && guards.length === 0) || !evaluable(loaded.byUrn, operation)) return 0;
  const module = loaded.moduleOf(domain);
  const compare = (urn: string, input: ValueIr, answer: Evaluated, evaluated: Evaluated | undefined): number => {
    if (evaluated === undefined) return 0;
    if (!same(answer, evaluated)) report(`${urn} ${shown(input)}: emitted ${shown(answer)}, evaluated ${shown(evaluated)}`);
    return 1;
  };
  const edges = edgesOf(loaded.byUrn, operation.input, loaded.checker).map((edge) => edge.accepted);
  const inputs = [...inputsOf(loaded.byUrn, operation.input, guards, loaded.checker), ...edges];
  let cases = 0;
  for (const input of inputs) {
    if (operation.body !== "none") {
      const run = module[camel(name)] as (value: unknown) => unknown;
      cases += compare(operation.urn, input, loaded.emitted(() => run(loaded.given(input))), evaluateOperation(loaded.byUrn, operation, input));
    }
    if (guards.length > 0) {
      const picker = module[`${camel(name)}Output`] as (value: unknown) => unknown;
      cases += compare(`${operation.urn}#guard`, input, loaded.emitted(() => picker(loaded.given(input))), evaluateGuard(loaded.byUrn, operation, input));
    }
  }
  return cases;
};

const generatedSuite = async (out: string, scope: "all" | "own" | "core"): Promise<Suite> => {
  const found = await loaded(out);
  const failures: string[] = [];
  const report = (line: string): void => {
    failures.push(line);
  };
  let parts = 0;
  let cases = 0;
  for (const model of found.inScope(scope)) {
    for (const definition of Object.values(model.definitions)) {
      if (Object.keys(definition.typeParameters).length > 0) continue;
      parts += 1;
      cases += ruleCases(found, definition.urn, { ref: definition.urn, arguments: {} }, report);
    }
    for (const [name, operation] of Object.entries(model.operations)) {
      parts += 1;
      cases += operationCases(found, model.contract.domain, name, operation, report);
    }
  }
  return { parts, cases, failures };
};

const results = new Map<string, Promise<Suite>>();

const ofSet = (name: string, contracts: string[]): Promise<Suite> => {
  const known = results.get(name);
  if (known !== undefined) return known;
  const fresh = generatedSuite(built(contracts), scopeOf(name));
  results.set(name, fresh);
  return fresh;
};

for (const [name, contracts] of SETS) {
  test(`the generated suite of ${name} passes on the emitted code`, async () => {
    const { parts, cases, failures } = await ofSet(name, contracts);
    assert.deepEqual(failures, []);
    assert.ok(parts === 0 || cases > 0, "the generated suite has no case");
  });
}

test("the generated suite covers each contract of the repository with many cases", async () => {
  let total = 0;
  for (const [name, contracts] of SETS) total += (await ofSet(name, contracts)).cases;
  assert.ok(total >= 3000, `only ${String(total)} cases ran`);
});

test("a minimum check that accepts its bound minus one fails the generated suite", async () => {
  const out = built(contractsIn(join(ROOT, "examples")));
  const path = join(out, "core.gen.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace(/(export function minimumCheck\(input: [^)]*\): boolean \{\n {2}return )(.*);/u, '$1atLeast({ left: input.value.add(rt.Decimal.of("1")), right: input.bound });');
  assert.notEqual(broken, text, "the check of the rule minimum is not where the test expects it");
  writeFileSync(path, broken);
  const { failures } = await generatedSuite(out, "all");
  assert.ok(
    failures.some((line) => line.includes(" urn:urn-forge:core:rule:minimum ") && line.includes("the emitted code does not refuse")),
    failures.join("\n"),
  );
});
