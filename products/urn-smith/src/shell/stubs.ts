import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, normalize, resolve } from "node:path";
import { ruleLines } from "../contract/problem-lines.ts";
import { generatedFilesLoadRule, implementationReturnsRule } from "../contracts/scenario-checking.generated.ts";
import type { DomainModel } from "../model/model.ts";
import { causeLine } from "../scenarios/cause.ts";
import { answerOf } from "../scenarios/finished-app.ts";
import { type BuiltModules, type MissingStubs, missingStubs, stubFiles, stubFolder } from "../scenarios/stubs.ts";
import { timeLimit } from "./clock.ts";
import { featureTexts } from "./feature-files.ts";
import { engineFor } from "./sandbox.ts";

const load = (used: DomainModel[], out: string): BuiltModules => {
  const engine = engineFor(out);
  return { rt: engine.runtime, modules: new Map(["core", ...used.map((model) => model.contract.domain)].map((domain) => [domain, engine.load(domain)])) };
};

const valibotProblem = (out: string): string[] => {
  const runtime = join(out, "runtime.ts");
  const found = answerOf(() => createRequire(resolve(runtime)).resolve("valibot"));
  return "error" in found ? [...ruleLines(runtime, generatedFilesLoadRule), causeLine(found.error)] : [];
};

export const stubsKeptIn = (models: Record<string, DomainModel>, out: string): string[] => {
  const { operations, rules } = missingStubs(models, out, new Map());
  return [...new Set([...operations, ...rules].map(({ path }) => path))].filter((path) => existsSync(path));
};

export const stubsMissingIn = (models: Record<string, DomainModel>, out: string): MissingStubs => {
  const folders = [...new Set(Object.keys(models).map((file) => stubFolder(file, out)))].filter((folder) => existsSync(folder));
  return missingStubs(models, out, new Map(folders.flatMap(featureTexts).map(({ path, text }) => [normalize(path), text])));
};

export const writeStubs = (missing: MissingStubs, used: DomainModel[], out: string, implementation: string, budget: number): { written?: string[]; errors?: string[]; warnings?: string[] } => {
  const absent = valibotProblem(out);
  if (absent.length > 0) return { errors: absent };
  let stubs: ReturnType<typeof stubFiles>;
  try {
    stubs = stubFiles(missing, load(used, out), () => timeLimit(budget));
  } catch (error) {
    return { errors: [...ruleLines(implementation, implementationReturnsRule), causeLine(error)] };
  }
  for (const { path, text } of stubs.files) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text, { flag: "wx" });
  }
  return { written: stubs.files.map(({ path }) => path), warnings: stubs.lines };
};
