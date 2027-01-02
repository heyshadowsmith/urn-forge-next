import { existsSync, readFileSync } from "node:fs";
import type { ContractFile } from "../contract/check-set.ts";
import { buildModels } from "../model/normalize.ts";
import { type ContractWithFeatures, domainsOf, type FeatureFile, type FeatureText, readFeatures } from "../scenarios/domains.ts";
import { type DomainFacts, featuresFolder } from "../scenarios/facts.ts";
import { filesEnding } from "./contract-files.ts";

export const featureTexts = (folder: string): FeatureText[] => filesEnding(folder, ".feature").map((path) => ({ path, text: readFileSync(path, "utf8") }));

export const featuresIn = (folder: string, facts: DomainFacts): FeatureFile[] => readFeatures(featureTexts(folder), facts);

export const domainsIn = (files: ContractFile[]): ContractWithFeatures[] => {
  const models = buildModels(files).models ?? {};
  const textsOf = (contract: string): FeatureText[] => (existsSync(featuresFolder(contract)) ? featureTexts(featuresFolder(contract)) : []);
  return domainsOf(files, models, new Map(Object.keys(models).map((contract) => [contract, textsOf(contract)])));
};
