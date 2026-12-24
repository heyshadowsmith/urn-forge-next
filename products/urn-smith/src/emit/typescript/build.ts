import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type ContractFile, problemLines } from "../../contract/check-set.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { writeImplementationStub, writeGenerated } from "./write.ts";
import { folderUsesTimeZones, NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "./time-zone-use.ts";
import { emitContract, fileName, implementationFileName, implementationStubText, RUNTIME_DIRECTORY } from "./emit.ts";

export interface BuildResult {
  lines: string[];
  failed: boolean;
  written: string[];
}

const COPIED_FILES = ["core.implementation.ts", "core.generated.ts", "case-folding.generated.ts", "i-regexp.ts", "runtime.ts", "tz-version.ts"];

const copy = (file: string, out: string): boolean => {
  const [from, to] = [join(RUNTIME_DIRECTORY, file), join(out, file)];
  if (existsSync(to) && readFileSync(to, "utf8") === readFileSync(from, "utf8")) return false;
  copyFileSync(from, to);
  return true;
};

export const buildContractSet = (files: ContractFile[], out: string, strict = false): BuildResult => {
  const built = buildModels(files);
  const lines = Object.entries(built.problems).flatMap(([name, problems]) => problems.flatMap((problem) => problemLines(`${name}#${problem.path}`, problem)));
  if (built.models === undefined || (strict && lines.length > 0)) return { lines, failed: true, written: [] };
  const models = Object.values(built.models);
  const set = [...models, coreModel()];
  const written: string[] = [];
  for (const model of models) {
    if (writeGenerated(join(out, fileName(model)), emitContract(model, set))) written.push(fileName(model));
    const stub = implementationStubText(model);
    if (stub !== undefined && writeImplementationStub(join(out, implementationFileName(model.contract.domain)), stub)) written.push(implementationFileName(model.contract.domain));
  }
  for (const file of COPIED_FILES) if (copy(file, out)) written.push(file);
  const zoned = folderUsesTimeZones(out, models.map((model) => model.contract.domain));
  if (zoned ? copy(TIME_ZONE_FILE, out) : writeGenerated(join(out, TIME_ZONE_FILE), NO_TIME_ZONE_DATA)) written.push(TIME_ZONE_FILE);
  return { lines, failed: false, written: written.sort().map((file) => join(out, file)) };
};
