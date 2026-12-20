import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type ContractFile } from "../../contract/header.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { writeImplementationStub, writeGenerated } from "./write.ts";
import { emitContract, fileName, implementationFileName, implementationStubText, RUNTIME_DIRECTORY } from "./emit.ts";

export interface DomainBuild {
  lines: string[];
  failed: boolean;
  written: string[];
}

const SHIPPED = ["core.implementation.ts", "core.generated.ts", "case-folding.generated.ts", "runtime.ts", "tz-version.ts"];

const ship = (file: string, out: string): boolean => {
  const [from, to] = [join(RUNTIME_DIRECTORY, file), join(out, file)];
  if (existsSync(to) && readFileSync(to, "utf8") === readFileSync(from, "utf8")) return false;
  copyFileSync(from, to);
  return true;
};

export const buildDomain = (files: ContractFile[], out: string, strict = false): DomainBuild => {
  const built = buildModels(files);
  const lines = Object.entries(built.problems).flatMap(([name, problems]) => problems.flatMap((problem) => [`${name}#${problem.path} ${problem.severity} ${problem.rule}: ${problem.message}`, `  fix: ${problem.fix}`]));
  if (built.models === undefined || (strict && lines.length > 0)) return { lines, failed: true, written: [] };
  const models = Object.values(built.models);
  const set = [...models, coreModel()];
  const written: string[] = [];
  for (const model of models) {
    if (writeGenerated(join(out, fileName(model)), emitContract(model, set))) written.push(fileName(model));
    const stub = implementationStubText(model);
    if (stub !== undefined && writeImplementationStub(join(out, implementationFileName(model.contract.domain)), stub)) written.push(implementationFileName(model.contract.domain));
  }
  for (const file of SHIPPED) if (ship(file, out)) written.push(file);
  return { lines, failed: false, written: written.sort().map((file) => join(out, file)) };
};
