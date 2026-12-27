import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
import type { ContractFile } from "../contract/check-set.ts";
import { problemLines } from "../contract/problem-lines.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { generatedFilesLoadRule } from "../contracts/scenario-checking.generated.ts";
import type { DomainModel } from "../model/model.ts";
import { buildModels } from "../model/normalize.ts";
import type { GeneratedModule } from "../scenarios/judge.ts";
import { causeLine } from "../scenarios/cause.ts";
import { problem } from "../scenarios/read.ts";
import { type BuiltModules, missingStubs, stubFiles, stubFolder } from "../scenarios/stubs.ts";
import { INPUT_BUDGET, timeLimit } from "./clock.ts";
import { featureTexts } from "./feature-files.ts";

const load = async (set: DomainModel[], out: string): Promise<BuiltModules | { lines: string[] }> => {
  let path = join(out, "runtime.ts");
  try {
    const rt = (await import(pathToFileURL(path).href)) as typeof Runtime;
    const modules = new Map<string, GeneratedModule>();
    for (const model of set) {
      path = join(out, `${model.contract.domain}.generated.ts`);
      if (existsSync(path)) modules.set(model.contract.domain, (await import(pathToFileURL(path).href)) as GeneratedModule);
    }
    return { rt, modules };
  } catch (error) {
    return { lines: [...problemLines(path, { ...problem(0, generatedFilesLoadRule), severity: "warning" }), causeLine(error)] };
  }
};

export const writeScenarioStubs = async (files: ContractFile[], out: string, budget = INPUT_BUDGET): Promise<{ written: string[]; lines: string[] }> => {
  const models = buildModels(files).models ?? {};
  const folders = [...new Set(Object.keys(models).map((file) => stubFolder(file, out)))].filter((folder) => existsSync(folder));
  const missing = missingStubs(models, out, new Map(folders.flatMap(featureTexts).map(({ path, text }) => [normalize(path), text])));
  if (missing.operations.length + missing.rules.length === 0) return { written: [], lines: [] };
  const loaded = await load(missing.set, out);
  const unloaded = "lines" in loaded ? loaded.lines : [];
  const stubs = stubFiles(missing, "lines" in loaded ? undefined : loaded, () => timeLimit(budget));
  for (const { folder, path, text } of stubs.files) {
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, text, { flag: "wx" });
  }
  return { written: stubs.files.map(({ path }) => path), lines: [...unloaded, ...stubs.lines] };
};
