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

export const domainsIn = (files: ContractFile[]): ContractWithFeatures[] => {
  const models = buildModels(files).models ?? {};
  const textsOf = (contract: string): FeatureText[] => (existsSync(featuresFolder(contract)) ? featureTexts(featuresFolder(contract)) : []);
  return domainsOf(files, models, new Map(Object.keys(models).map((contract) => [contract, textsOf(contract)])));
};
