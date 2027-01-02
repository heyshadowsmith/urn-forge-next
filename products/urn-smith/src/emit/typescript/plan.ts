import type { ContractFile } from "../../contract/check-set.ts";
import { problemLines, problemPlace } from "../../contract/problem-lines.ts";
import type { DomainModel } from "../../model/model.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { emitContract, fileName, implementationStubText } from "./emit.ts";
import { implementationFileName } from "./names.ts";

export interface PlannedFile {
  file: string;
  text: string;
}

export interface BuildPlan {
  lines: string[];
  failed: boolean;
  domains: string[];
  generated: PlannedFile[];
  stubs: PlannedFile[];
}

export const COPIED_FILES = ["core.implementation.ts", "core.generated.ts", "case-folding.generated.ts", "i-regexp.ts", "runtime.ts", "tz-version.ts"];

export const generatedFile = (model: DomainModel, set: DomainModel[]): PlannedFile => ({ file: fileName(model), text: emitContract(model, set) });

export const buildPlan = (files: ContractFile[], strict: boolean): BuildPlan => {
  const built = buildModels(files);
  const lines = Object.entries(built.problems).flatMap(([name, problems]) => problems.flatMap((problem) => problemLines(problemPlace(name, problem), problem)));
  if (built.models === undefined || (strict && lines.length > 0)) return { lines, failed: true, domains: [], generated: [], stubs: [] };
  const models = Object.values(built.models);
  const set = [...models, coreModel()];
  return {
    lines,
    failed: false,
    domains: models.map((model) => model.contract.domain),
    generated: models.map((model) => generatedFile(model, set)),
    stubs: models.flatMap((model) => {
      const text = implementationStubText(model, set);
      return text === undefined ? [] : [{ file: implementationFileName(model.contract.domain), text }];
    }),
  };
};
