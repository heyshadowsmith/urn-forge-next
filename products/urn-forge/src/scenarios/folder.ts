import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { ContractFile } from "../contract/header.ts";
import type { DomainModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
import { type Parts, readFeature } from "./read.ts";

export const featuresFolder = (contract: string): string => join(dirname(contract), `${basename(contract, ".contract.yaml")}.features`);

const partsOf = (model: DomainModel, byUrn: Map<string, DomainModel>): Parts => {
  const models = [model, ...Object.keys(model.uses).flatMap((urn) => byUrn.get(urn) ?? [])];
  const urns = (section: "operations" | "definitions" | "rules"): Set<string> => new Set(models.flatMap((each) => Object.values(each[section]).map((part) => part.urn)));
  return { operations: urns("operations"), definitions: urns("definitions"), rules: urns("rules") };
};

export const featureProblemLines = (files: ContractFile[]): string[] => {
  const { models } = buildModels(files);
  if (models === undefined) return [];
  const core = coreModel();
  const byUrn = new Map([core, ...Object.values(models)].map((model) => [model.contract.urn, model]));
  return files.flatMap(({ name }) => {
    const model = models[name];
    const folder = featuresFolder(name);
    if (model === undefined || !existsSync(folder)) return [];
    const parts = partsOf(model, byUrn);
    return readdirSync(folder)
      .filter((file) => file.endsWith(".feature"))
      .sort()
      .flatMap((file) => {
        const path = join(folder, file);
        return readFeature(readFileSync(path, "utf8"), parts).problems.flatMap(({ line, rule, message, fix }) => [`${path}:${String(line)} error ${rule}: ${message}`, `  fix: ${fix}`]);
      });
  });
};
