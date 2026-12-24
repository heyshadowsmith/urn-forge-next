import { basename, dirname, join } from "node:path";
import { type ContractFile, problemLines } from "../contract/check-set.ts";
import type { DomainModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { type Parts, type ReadFeature, readFeature } from "./read.ts";

export interface FeatureFile {
  path: string;
  read: ReadFeature;
}

export interface ContractWithFeatures {
  contract: string;
  model: DomainModel;
  byUrn: Map<string, DomainModel>;
  features: FeatureFile[];
}

export const featuresFolder = (contract: string): string => join(dirname(contract), `${basename(contract, ".contract.yaml")}.features`);

export const partsOf = (model: DomainModel, byUrn: Map<string, DomainModel>): Parts => {
  const models = [model, ...Object.keys(model.uses).flatMap((urn) => byUrn.get(urn) ?? [])];
  const urns = (section: "definitions" | "rules"): Set<string> => new Set(models.flatMap((each) => Object.values(each[section]).map((part) => part.urn)));
  const operations = new Map(models.flatMap((each) => Object.values(each.operations).map((operation) => [operation.urn, new Map(operation.outputs.map((output) => [output.name, output.value !== undefined]))] as const)));
  return { operations, definitions: urns("definitions"), rules: urns("rules") };
};

export interface FeatureText {
  path: string;
  text: string;
}

export const readFeatures = (texts: FeatureText[], parts: Parts): FeatureFile[] => texts.map(({ path, text }) => ({ path, read: readFeature(text, parts) }));

export const domainsOf = (files: ContractFile[], models: Record<string, DomainModel>, features: ReadonlyMap<string, FeatureText[]>): ContractWithFeatures[] => {
  const byUrn = new Map([coreModel(), ...Object.values(models)].map((model) => [model.contract.urn, model]));
  return files.flatMap(({ name }) => {
    const model = models[name];
    const texts = features.get(name);
    if (model === undefined || texts === undefined) return [];
    return [{ contract: name, model, byUrn, features: readFeatures(texts, partsOf(model, byUrn)) }];
  });
};

export const featureProblemLines = (domains: ContractWithFeatures[]): string[] =>
  domains.flatMap(({ features }) => features.flatMap(({ path, read }) => read.problems.flatMap((found) => problemLines(`${path}:${String(found.line)}`, found))));
