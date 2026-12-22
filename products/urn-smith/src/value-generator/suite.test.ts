import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { lintErrors, typeErrors } from "../gate.ts";
import { camel, partName } from "../emit/typescript/names.ts";
import { type BodyModel, conditionsOf, type DefinitionModel, type OperationModel, type TypeModel, type ValueModel } from "../model/model.ts";
import { built, contractsIn, implementationsOf, loaded, type LoadedSet, removeBuilt, ROOT, same, scopeOf, SETS } from "./agreement.ts";
import { evaluable, evaluateGuard, evaluateOperation, evaluateValue, refusalsOf, refusalsWithFunctions, type Evaluated } from "./reference-evaluator.ts";
import { edgesOf, inputsOf, sampleOf } from "./value-generator.ts";

after(removeBuilt);

interface Suite {
  parts: number;
  cases: number;
  failures: string[];
}

const shown = (value: unknown): string => JSON.stringify(value);

const ruleCases = (loaded: LoadedSet, urn: string, type: TypeModel, report: (line: string) => void): number => {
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

const KINDS: ValueModel[] = [{ string: "x" }, { decimal: "1" }, { boolean: true }, { list: [] }, { map: {} }];
const kindOf = (value: ValueModel): string => Object.keys(value)[0] ?? "";
const otherKind = (value: ValueModel): ValueModel => KINDS.find((kind) => kindOf(kind) !== kindOf(value)) ?? { string: "x" };

const shapesOf = (sample: ValueModel): (ValueModel | null)[] => {
  const shapes: (ValueModel | null)[] = [null, ...KINDS.filter((kind) => kindOf(kind) !== kindOf(sample))];
  if (!("map" in sample)) return shapes;
  for (const [key, value] of Object.entries(sample.map)) {
    shapes.push({ map: { ...sample.map, [key]: otherKind(value) } });
    if ("string" in value) shapes.push({ map: { ...sample.map, [key]: { string: "no-such-variant" } } }, { map: { ...sample.map, [key]: { string: "constructor" } } });
  }
  for (const key of ["no-such-key", "toString", "constructor"]) shapes.push({ map: { ...sample.map, [key]: { string: "x" } } });
  shapes.push({ map: Object.fromEntries([...Object.entries(sample.map), ["__proto__", { string: "x" }]]) });
  return shapes;
};

const listed = (issues: { rule: string; path: (string | number)[] }[]): string[] => [...new Set(issues.map(({ rule, path }) => `${rule} ${shown(path.map(String))}`))].sort();

const shapeCases = (loaded: LoadedSet, urn: string, type: TypeModel, report: (line: string) => void): number => {
  const sample = sampleOf(loaded.byUrn, type, loaded.checker);
  if (sample === undefined) return 0;
  let cases = 0;
  for (const value of shapesOf(sample)) {
    const emitted = loaded.parsed(type, value);
    const evaluated = refusalsOf(loaded.byUrn, type, value);
    if (emitted === undefined || evaluated === undefined) continue;
    cases += 1;
    const [left, right] = [emitted.ok ? [] : listed(emitted.issues), listed(evaluated)];
    if (shown(left) !== shown(right)) report(`${urn} shape ${shown(value)}: the emitted code gives ${shown(left)}, the reference evaluator ${shown(right)}`);
  }
  return cases;
};

const functionCases = (loaded: LoadedSet, definition: DefinitionModel, report: (line: string) => void): number => {
  const type: TypeModel = { ref: definition.urn, arguments: {} };
  const functions = Object.entries(definition.properties ?? {}).flatMap(([name, property]) => ("function" in property.type ? [name] : []));
  let cases = 0;
  for (const name of functions) {
    for (const kind of KINDS) {
      const entries = Object.fromEntries(functions.map((other): [string, ValueModel | "function"] => [other, other === name ? kind : "function"]));
      const emitted = loaded.parsedWithFunctions(type, entries);
      const evaluated = refusalsWithFunctions(loaded.byUrn, type, entries);
      if (emitted === undefined || evaluated === undefined) continue;
      cases += 1;
      const [left, right] = [emitted.ok ? [] : listed(emitted.issues), listed(evaluated)];
      if (shown(left) !== shown(right)) report(`${definition.urn} ${name} as ${kindOf(kind)}: the emitted code gives ${shown(left)}, the reference evaluator ${shown(right)}`);
    }
  }
  return cases;
};

const operationCases = (loaded: LoadedSet, domain: string, name: string, operation: OperationModel, implementations: Set<string>, report: (line: string) => void): number => {
  const guards = conditionsOf(operation).flatMap((urn): BodyModel[] => {
    const condition = partName(urn);
    const body = loaded.byUrn.get(condition.contract)?.operations[condition.name]?.body;
    return body === undefined || body === "none" ? [] : [body];
  });
  const module = loaded.moduleOf(domain);
  const picker = module[`${camel(name)}OutputName`];
  const picks = operation.outputs.length > 1 || operation.rules.length > 0;
  if ((typeof picker === "function") !== picks) report(`${operation.urn}: the emitted code ${picks ? "has no" : "has a"} function that picks its output`);
  if ((operation.body === "none" && !picks) || !evaluable(loaded.byUrn, operation)) return 0;
  const compare = (urn: string, input: ValueModel, answer: Evaluated, evaluated: Evaluated | undefined): number => {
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
    if (operation.body === "none" && conditionsOf(operation).length > 0 && implementations.has(domain)) {
      const run = module[camel(name)] as (value: unknown) => { output: string };
      cases += compare(`${operation.urn}#implementation`, input, loaded.emitted(() => run(loaded.given(input)).output), evaluateGuard(loaded.byUrn, operation, input));
    }
    if (typeof picker === "function") {
      const pick = picker as (value: unknown) => unknown;
      cases += compare(`${operation.urn}#guard`, input, loaded.emitted(() => pick(loaded.given(input))), evaluateGuard(loaded.byUrn, operation, input));
    }
  }
  return cases;
};

const generatedSuite = async (out: string, scope: "all" | "own" | "core", implementations: Set<string> = new Set()): Promise<Suite> => {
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
      cases += shapeCases(found, definition.urn, { ref: definition.urn, arguments: {} }, report);
      cases += functionCases(found, definition, report);
    }
    for (const [name, operation] of Object.entries(model.operations)) {
      parts += 1;
      cases += operationCases(found, model.contract.domain, name, operation, implementations, report);
    }
  }
  failures.push(...typeErrors(out), ...(await lintErrors(out)).filter((error) => error.includes(".generated.ts")));
  return { parts, cases, failures };
};

const results = new Map<string, Promise<Suite>>();

const ofSet = (name: string, contracts: string[]): Promise<Suite> => {
  const known = results.get(name);
  if (known !== undefined) return known;
  const implementations = new Set(implementationsOf(contracts).map((implementation) => (implementation.split("/").at(-1) ?? "").replace(/\.implementation\.ts$/, "")));
  const fresh = generatedSuite(built(contracts), scopeOf(name), implementations);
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
  const path = join(out, "core.generated.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace(/(export function atLeastBoundCheck\(input: [^)]*\): boolean \{\n {2}return )(.*);/u, '$1atLeast({ left: input.value.add(rt.Decimal.of("1")), right: input.bound });');
  assert.notEqual(broken, text, "the check of the rule minimum is not where the test expects it");
  writeFileSync(path, broken);
  const { failures } = await generatedSuite(out, "all");
  assert.ok(
    failures.some((line) => line.includes(" urn:urn-smith:core:rule:at-least-bound ") && line.includes("the emitted code does not refuse")),
    failures.join("\n"),
  );
});

test("a runtime that names each shape issue unknown-key fails the generated suite", async () => {
  const out = built(contractsIn(join(ROOT, "examples")));
  const path = join(out, "runtime.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace('if (issue.expected === "never") return', "if (true) return");
  assert.notEqual(broken, text, "the unknown-key issue is not where the test expects it");
  writeFileSync(path, broken);
  const { failures } = await generatedSuite(out, "all");
  assert.ok(
    failures.some((line) => line.includes(" shape ") && line.includes("urn:urn-smith:core:rule:known-key")),
    failures.slice(0, 5).join("\n"),
  );
});

const brokenRuntime = async (folder: string, from: string, to: string): Promise<string[]> => {
  const out = built(contractsIn(join(ROOT, folder)));
  const path = join(out, "runtime.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace(from, to);
  assert.notEqual(broken, text, `${from} is not in the runtime`);
  writeFileSync(path, broken);
  return (await generatedSuite(out, "all")).failures;
};

test("a runtime that reads null as an object fails the generated suite", async () => {
  const failures = await brokenRuntime("products/urn-smith/fixtures/edges", 'typeof value === "object" && value !== null ? "object" : undefined', '"object"');
  assert.ok(
    failures.some((line) => line.includes(" shape null")),
    failures.slice(0, 5).join("\n"),
  );
});

test("a runtime whose rules hold when their check fails while it runs fails the generated suite", async () => {
  const failures = await brokenRuntime("products/urn-smith/fixtures/edges", "if (unwritten === undefined || rule === undefined) return token;", "if (unwritten === undefined || rule === undefined) return undefined;");
  assert.ok(
    failures.some((line) => line.includes("urn:acme:edges:rule:divides-twelve")),
    failures.slice(0, 5).join("\n"),
  );
});
