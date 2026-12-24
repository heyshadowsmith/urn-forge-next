import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContractFile } from "../contract/check-set.ts";
import { buildModels } from "../model/normalize.ts";
import { type ContractWithFeatures, domainsOf, type FeatureFile, type FeatureText, readFeatures } from "../scenarios/domains.ts";
import { type DomainFacts, featuresFolder } from "../scenarios/facts.ts";

export const featureTexts = (folder: string): FeatureText[] =>
  readdirSync(folder)
    .filter((file) => file.endsWith(".feature"))
    .sort()
    .map((file) => join(folder, file))
    .map((path) => ({ path, text: readFileSync(path, "utf8") }));

export const featuresIn = (folder: string, facts: DomainFacts): FeatureFile[] => readFeatures(featureTexts(folder), facts);

export const readDomains = (files: ContractFile[]): ContractWithFeatures[] => {
  const models = buildModels(files).models ?? {};
  const found = Object.keys(models).filter((contract) => existsSync(featuresFolder(contract)));
  return domainsOf(files, models, new Map(found.map((contract) => [contract, featureTexts(featuresFolder(contract))])));
};
