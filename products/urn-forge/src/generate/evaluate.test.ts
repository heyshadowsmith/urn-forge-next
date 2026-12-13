import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type * as Runtime from "../emit/domain/runtime.ts";
import { camel, partName, pascal } from "../emit/domain/names.ts";
import type { DomainModel, OperationIr, TypeIr, ValueIr } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
import { evaluable, evaluateGuard, evaluateOperation, type Evaluated } from "./evaluate.ts";
import { type Checker, plainOf, propertyInputsOf, seeded } from "./generate.ts";

const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const INPUTS = 25;

type Module = Record<string, unknown>;

const contractsIn = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? [] : entry.name.endsWith(".contract.yaml") ? [join(folder, entry.name)] : []));

const SETS: [string, string[]][] = [
  ["examples", contractsIn(join(ROOT, "examples"))],
  ...readdirSync(join(ROOT, "products/urn-forge/fixtures"))
    .filter((name) => statSync(join(ROOT, "products/urn-forge/fixtures", name)).isDirectory())
    .map((name): [string, string[]] => [`fixtures/${name}`, contractsIn(join(ROOT, "products/urn-forge/fixtures", name))]),
  ["contract", ["contract-checking", "scenario-checking"].map((name) => join(ROOT, `products/urn-forge/src/contract/${name}.contract.yaml`))],
  ...readdirSync(join(ROOT, "tools"))
    .filter((name) => statSync(join(ROOT, "tools", name)).isDirectory())
    .map((name): [string, string[]] => [`tools/${name}`, contractsIn(join(ROOT, "tools", name))]),
];

const folders: string[] = [];
after(() => {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

const built = (contracts: string[]): string => {
  mkdirSync(GENERATED, { recursive: true });
  const out = mkdtempSync(join(GENERATED, "evaluate-"));
  folders.push(out);
  for (const contract of contracts) cpSync(contract, join(out, contract.split("/").at(-1) ?? ""));
  const result = spawnSync(process.execPath, [cli, "build", "--out", out, out], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return out;
};

const modelsOf = (out: string): { byUrn: Map<string, DomainModel>; models: DomainModel[] } => {
  const files = contractsIn(out).map((name) => ({ name, text: readFileSync(name, "utf8") }));
  const { models } = buildModels(files);
  const own = Object.values(models ?? {});
  return { byUrn: new Map([coreModel(), ...own].map((model) => [model.contract.urn, model])), models: own };
};

const plain = (value: unknown, rt: typeof Runtime): unknown => {
  if (value instanceof rt.Decimal) return { decimal: value.toString() };
  if (Array.isArray(value)) return value.map((item) => plain(item, rt));
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.keys(value)
        .filter((key) => (value as Module)[key] !== undefined)
        .sort()
        .map((key) => [key, plain((value as Module)[key], rt)]),
    );
  }
  return value;
};

const emittedOutcome = (rt: typeof Runtime, run: () => unknown): Evaluated => {
  try {
    return { ok: true, value: plain(run(), rt) };
  } catch (error) {
    if (!(error instanceof rt.Failure)) return { ok: false, rules: [] };
    return { ok: false, rules: [...new Set(error.issues.map((issue) => issue.rule))].sort() };
  }
};

const ordered = (outcome: Evaluated): Evaluated => (outcome.ok ? { ok: true, value: JSON.parse(JSON.stringify(outcome.value)) as unknown } : outcome);

interface Agreement {
  bodies: number;
  compared: number;
  disagreements: string[];
}

const agreement = async (out: string, scope: "all" | "own" | "core"): Promise<Agreement> => {
  const { byUrn, models } = modelsOf(out);
  const rt = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof Runtime;
  const modules = new Map<string, Module>();
  const moduleOf = async (domain: string): Promise<Module> => {
    const known = modules.get(domain);
    if (known !== undefined) return known;
    const loaded = (await import(pathToFileURL(join(out, `${domain}.gen.ts`)).href)) as Module;
    modules.set(domain, loaded);
    return loaded;
  };
  for (const model of [coreModel(), ...models]) await moduleOf(model.contract.domain);
  const checker: Checker = (type: TypeIr, value: ValueIr) => {
    if (!("ref" in type) || Object.keys(type.arguments).length > 0) return undefined;
    const { domain, name } = partName(type.ref);
    const schema = modules.get(domain)?.[`${pascal(name)}Schema`];
    if (typeof schema !== "object" || schema === null) return undefined;
    const parsed = rt.parse(schema as Parameters<typeof rt.parse>[0], plainOf(value, (text) => rt.Decimal.of(text)));
    return parsed.ok ? [] : parsed.issues.map(({ rule, path }) => ({ rule, path }));
  };
  let bodies = 0;
  let compared = 0;
  const disagreements: string[] = [];
  const compare = (urn: string, input: ValueIr, emitted: Evaluated, evaluated: Evaluated | undefined): void => {
    if (evaluated === undefined) return;
    compared += 1;
    if (JSON.stringify(ordered(emitted)) !== JSON.stringify(ordered(evaluated))) {
      disagreements.push(`${urn} ${JSON.stringify(input)}: emitted ${JSON.stringify(emitted)}, evaluated ${JSON.stringify(evaluated)}`);
    }
  };
  for (const model of scope === "core" ? [coreModel()] : scope === "own" ? models : [coreModel(), ...models]) {
    const module = await moduleOf(model.contract.domain);
    for (const [name, operation] of Object.entries(model.operations) as [string, OperationIr][]) {
      const guarded = operation.outputs.some((output) => typeof output.when === "object");
      if (operation.body === "none" && !guarded) continue;
      bodies += 1;
      if (!evaluable(byUrn, operation)) continue;
      for (const input of propertyInputsOf(byUrn, operation.input, checker, seeded(operation.urn), INPUTS)) {
        const given = plainOf(input, (text) => rt.Decimal.of(text));
        if (operation.body !== "none") {
          compare(operation.urn, input, emittedOutcome(rt, () => (module[camel(name)] as (value: unknown) => unknown)(given)), evaluateOperation(byUrn, operation, input));
        }
        if (guarded) {
          const picker = module[`${camel(name)}Output`] as (value: unknown) => unknown;
          compare(`${operation.urn}#guard`, input, emittedOutcome(rt, () => picker(given)), evaluateGuard(byUrn, operation, input));
        }
      }
    }
  }
  return { bodies, compared, disagreements };
};

for (const [name, contracts] of SETS) {
  test(`the reference evaluator gives the answer of the emitted code for each body of ${name}`, async () => {
    const { bodies, compared, disagreements } = await agreement(built(contracts), name === "examples" ? "all" : "own");
    assert.deepEqual(disagreements, []);
    assert.ok(bodies === 0 || compared > 0, "no body was compared");
  });
}

test("the bodies of the examples, the core and each contract of URN Forge are compared on many inputs", async () => {
  let total = 0;
  for (const [name, contracts] of SETS) total += (await agreement(built(contracts), name === "examples" ? "all" : "own")).compared;
  assert.ok(total >= 1500, `only ${String(total)} answers were compared`);
});

test("a broken check of the rule minimum in the emitted code disagrees with the reference evaluator", async () => {
  const out = built(contractsIn(join(ROOT, "examples")));
  const path = join(out, "core.gen.ts");
  const text = readFileSync(path, "utf8");
  const broken = text.replace(/(export function minimumCheck\(input: [^)]*\): boolean \{\n {2}return )(.*);/u, '$1atLeast({ left: input.bound, right: input.value });');
  assert.notEqual(broken, text, "the check of the rule minimum is not where the test expects it");
  writeFileSync(path, broken);
  const { disagreements } = await agreement(out, "core");
  assert.ok(
    disagreements.some((line) => line.startsWith("urn:urn-forge:core:operation:minimum-check ")),
    disagreements.join("\n"),
  );
});

test("a body that calls a hand-written operation is not evaluable", () => {
  const out = built(contractsIn(join(ROOT, "tools/doctor")));
  const { models, byUrn } = modelsOf(out);
  const doctor = models.find((model) => model.contract.domain === "doctor");
  const nodeOk = doctor?.operations["node-ok"];
  assert.ok(nodeOk !== undefined && nodeOk.body !== "none");
  assert.equal(evaluable(byUrn, nodeOk), false);
});
