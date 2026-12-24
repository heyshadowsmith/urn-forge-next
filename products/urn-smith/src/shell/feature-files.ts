import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContractFile } from "../contract/check-set.ts";
import type { DomainModel } from "../model/model.ts";
import { buildModels } from "../model/normalize.ts";
import { type ContractWithFeatures, domainsOf, type FeatureFile, featuresFolder, type FeatureText, readFeatures } from "../scenarios/domains.ts";
import type { Parts } from "../scenarios/read.ts";

export const featureTexts = (folder: string): FeatureText[] =>
  readdirSync(folder)
    .filter((file) => file.endsWith(".feature"))
    .sort()
    .map((file) => join(folder, file))
    .map((path) => ({ path, text: readFileSync(path, "utf8") }));

export const featuresIn = (folder: string, parts: Parts, model: DomainModel): FeatureFile[] => readFeatures(featureTexts(folder), parts, model);

export const readDomains = (files: ContractFile[]): ContractWithFeatures[] => {
  const models = buildModels(files).models ?? {};
  const found = Object.keys(models).filter((contract) => existsSync(featuresFolder(contract)));
  return domainsOf(files, models, new Map(found.map((contract) => [contract, featureTexts(featuresFolder(contract))])));
};
