import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type * as Runtime from "../contracts/runtime.ts";
import { partName, pascal } from "../emit/typescript/names.ts";
import type { DomainModel, TypeModel, ValueModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
import { buildContractSet } from "../emit/typescript/build.ts";
import type { Evaluated } from "./reference-evaluator.ts";
import { type Checker, plainOf } from "./value-generator.ts";
import type { GeneratedModule } from "../scenarios/sandbox.ts";

export const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));

export const contractsIn = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? [] : entry.name.endsWith(".contract.yaml") ? [join(folder, entry.name)] : []));

const foldersIn = (folder: string): string[] => readdirSync(join(ROOT, folder)).filter((name) => statSync(join(ROOT, folder, name)).isDirectory());

export const SETS: [string, string[]][] = [
  ["examples", contractsIn(join(ROOT, "examples"))],
  ...foldersIn("products/urn-smith/fixtures").map((name): [string, string[]] => [`fixtures/${name}`, contractsIn(join(ROOT, "products/urn-smith/fixtures", name))]),
  ["src/contracts", ["contract-checking", "scenario-checking"].map((name) => join(ROOT, `products/urn-smith/src/contracts/${name}.contract.yaml`))],
  ...foldersIn("tools").map((name): [string, string[]] => [`tools/${name}`, contractsIn(join(ROOT, "tools", name))]),
];

export const scopeOf = (name: string): "all" | "own" => (name === "examples" ? "all" : "own");

const folders: string[] = [];

export const removeBuilt = (): void => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
};

const FIXTURES = join(ROOT, "products/urn-smith/fixtures");

export const implementationsOf = (contracts: string[]): string[] =>
  contracts.filter((contract) => contract.startsWith(FIXTURES)).map((contract) => contract.replace(/\.contract\.yaml$/, ".implementation.ts")).filter((hand) => existsSync(hand));

export const built = (contracts: string[]): string => {
  mkdirSync(GENERATED, { recursive: true });
  const out = mkdtempSync(join(GENERATED, "agreement-"));
  folders.push(out);
  for (const contract of contracts) cpSync(contract, join(out, contract.split("/").at(-1) ?? ""));
  for (const implementation of implementationsOf(contracts)) cpSync(implementation, join(out, implementation.split("/").at(-1) ?? ""));
  const files = contractsIn(out).map((name) => ({ name, text: readFileSync(name, "utf8") }));
  const result = buildContractSet(files, out, false);
  if (result.failed) throw new Error(result.lines.join("\n"));
  return out;
};

export const modelsOf = (out: string): { byUrn: Map<string, DomainModel>; models: DomainModel[] } => {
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
        .filter((key) => (value as GeneratedModule)[key] !== undefined)
        .sort()
        .map((key) => [key, plain((value as GeneratedModule)[key], rt)]),
    );
  }
  return value;
};

export const ordered = (outcome: Evaluated): Evaluated => (outcome.ok ? { ok: true, value: JSON.parse(JSON.stringify(outcome.value)) as unknown } : outcome);

export const same = (left: Evaluated, right: Evaluated): boolean => JSON.stringify(ordered(left)) === JSON.stringify(ordered(right));

export interface LoadedSet {
  byUrn: Map<string, DomainModel>;
  models: DomainModel[];
  rt: typeof Runtime;
  moduleOf: (domain: string) => GeneratedModule;
  checker: Checker;
  given: (value: ValueModel | null) => unknown;
  emitted: (run: () => unknown) => Evaluated;
  parsed: (type: TypeModel, value: ValueModel | null) => { ok: true; value: Evaluated } | { ok: false; issues: { rule: string; path: (string | number)[] }[] } | undefined;
  parsedWithFunctions: (type: TypeModel, entries: Record<string, ValueModel | "function">) => { ok: true; value: Evaluated } | { ok: false; issues: { rule: string; path: (string | number)[] }[] } | undefined;
  inScope: (scope: "all" | "own" | "core") => DomainModel[];
}

export const loaded = async (out: string): Promise<LoadedSet> => {
  const { byUrn, models } = modelsOf(out);
  const rt = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof Runtime;
  const modules = new Map<string, GeneratedModule>();
  for (const model of [coreModel(), ...models]) {
    const { domain } = model.contract;
    if (!modules.has(domain)) modules.set(domain, (await import(pathToFileURL(join(out, `${domain}.generated.ts`)).href)) as GeneratedModule);
  }
  const moduleOf = (domain: string): GeneratedModule => modules.get(domain) ?? {};
  const given = (value: ValueModel | null): unknown => (value === null ? null : plainOf(value, (text) => rt.Decimal.of(text)));
  const parsedPlain = (type: TypeModel, value: unknown): ReturnType<LoadedSet["parsed"]> => {
    if (!("ref" in type) || Object.keys(type.arguments).length > 0) return undefined;
    const { domain, name } = partName(type.ref);
    const schema = moduleOf(domain)[`${pascal(name)}Schema`];
    if (typeof schema !== "object" || schema === null) return undefined;
    const result = rt.parse(schema as Parameters<typeof rt.parse>[0], value);
    return result.ok ? { ok: true, value: { ok: true, value: plain(result.value, rt) } } : { ok: false, issues: result.issues.map(({ rule, path }) => ({ rule, path })) };
  };
  const parsed: LoadedSet["parsed"] = (type, value) => parsedPlain(type, given(value));
  const parsedWithFunctions: LoadedSet["parsedWithFunctions"] = (type, entries) =>
    parsedPlain(type, Object.fromEntries(Object.entries(entries).map(([key, entry]) => [key, entry === "function" ? () => undefined : given(entry)])));
  const checker: Checker = (type, value) => {
    const result = parsed(type, value);
    return result === undefined ? undefined : result.ok ? [] : result.issues;
  };
  const emitted = (run: () => unknown): Evaluated => {
    try {
      return { ok: true, value: plain(run(), rt) };
    } catch (error) {
      if (!(error instanceof rt.Failure)) return { ok: false, rules: [] };
      return { ok: false, rules: [...new Set(error.issues.map((issue) => issue.rule))].sort(), operation: error.operation };
    }
  };
  const inScope = (scope: "all" | "own" | "core"): DomainModel[] => (scope === "core" ? [coreModel()] : scope === "own" ? models : [coreModel(), ...models]);
  return { byUrn, models, rt, moduleOf, checker, given, emitted, parsed, parsedWithFunctions, inScope };
};
