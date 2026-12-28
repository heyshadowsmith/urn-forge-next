import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
import { problemLines } from "../contract/problem-lines.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { generatedFilesLoadRule, implementationReturnsRule } from "../contracts/scenario-checking.generated.ts";
import type { DomainModel } from "../model/model.ts";
import type { GeneratedModule } from "../scenarios/judge.ts";
import { causeLine } from "../scenarios/cause.ts";
import { problem } from "../scenarios/read.ts";
import { type BuiltModules, type MissingStubs, missingStubs, stubFiles, stubFolder } from "../scenarios/stubs.ts";
import { timeLimit } from "./clock.ts";
import { featureTexts } from "./feature-files.ts";

const load = async (used: DomainModel[], out: string): Promise<BuiltModules | { lines: string[] }> => {
  let path = join(out, "runtime.ts");
  try {
    const rt = (await import(pathToFileURL(path).href)) as typeof Runtime;
    const modules = new Map<string, GeneratedModule>();
    for (const domain of ["core", ...used.map((model) => model.contract.domain)]) {
      path = join(out, `${domain}.generated.ts`);
      modules.set(domain, (await import(pathToFileURL(path).href)) as GeneratedModule);
    }
    return { rt, modules };
  } catch (error) {
    return { lines: [...problemLines(path, problem(0, generatedFilesLoadRule)), causeLine(error)] };
  }
};

export const stubsKeptIn = (models: Record<string, DomainModel>, out: string): string[] => {
  const { operations, rules } = missingStubs(models, out, new Map());
  return [...new Set([...operations, ...rules].map(({ path }) => path))].filter((path) => existsSync(path));
};

export const stubsMissingIn = (models: Record<string, DomainModel>, out: string): MissingStubs => {
  const folders = [...new Set(Object.keys(models).map((file) => stubFolder(file, out)))].filter((folder) => existsSync(folder));
  return missingStubs(models, out, new Map(folders.flatMap(featureTexts).map(({ path, text }) => [normalize(path), text])));
};

export interface StubsWritten {
  written: string[];
  errors: string[];
  warnings: string[];
}

export const writeStubs = async (missing: MissingStubs, used: DomainModel[], out: string, implementation: string, budget: number): Promise<StubsWritten> => {
  const loaded = await load(used, out);
  if ("lines" in loaded) return { written: [], errors: loaded.lines, warnings: [] };
  try {
    const stubs = stubFiles(missing, loaded, () => timeLimit(budget));
    for (const { folder, path, text } of stubs.files) {
      mkdirSync(folder, { recursive: true });
      writeFileSync(path, text, { flag: "wx" });
    }
    return { written: stubs.files.map(({ path }) => path), errors: [], warnings: stubs.lines };
  } catch (error) {
    return { written: [], errors: [...problemLines(implementation, problem(0, implementationReturnsRule)), causeLine(error)], warnings: [] };
  }
};
