import type { ContractFile } from "../contract/check-set.ts";
import { problemLines } from "../contract/problem-lines.ts";
import { wellFormedWaiverRule } from "../contracts/scenario-checking.generated.ts";
import { conditionsOf, type DomainModel, type OperationModel, type TypeModel } from "../model/model.ts";
import { coreModel } from "../model/normalize.ts";
import { stateChangesOf, transitionsIn } from "../model/state-changes.ts";
import { boundFacts } from "./bounds.ts";
import { coverageGaps, type Gap } from "./coverage.ts";
import { type DomainFacts, nameOf, type OperationFact, type RuleFact, type StateFact } from "./facts.ts";
import { problem, type ReadFeature, readFeature } from "./read.ts";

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

const typeText = (type: TypeModel): string => ("ref" in type ? nameOf(type.ref) : "kind" in type ? String(type.kind) : "value");

const inputLines = (model: DomainModel, type: TypeModel): string[] => {
  const properties = "ref" in type ? model.definitions[nameOf(type.ref)]?.properties : undefined;
  return properties === undefined ? [`<${typeText(type)}>`] : Object.entries(properties).map(([name, property]) => `${name}: <${typeText(property.type)}>`);
};

const startsElsewhere = (byUrn: ReadonlyMap<string, DomainModel>, model: DomainModel, urn: string): boolean =>
  Object.values(model.operations).some((operation) => operation.outputs.some(({ value }) => stateChangesOf(byUrn, model, operation, value).some(({ lifecycle, before }) => lifecycle.urn === urn && before.from === "among")));

const stateFacts = (byUrn: ReadonlyMap<string, DomainModel>, model: DomainModel, operation: OperationModel): StateFact[] =>
  operation.outputs.flatMap(({ name, value }) =>
    stateChangesOf(byUrn, model, operation, value).filter(({ before }) => before.from !== "among").map(({ lifecycle, before }) => ({
      lifecycle: lifecycle.urn,
      output: name,
      property: lifecycle.stateProperty,
      states: lifecycle.states,
      ...(before.from === "property" ? { holder: before.name } : {}),
      ...(before.from === "nothing" ? { initial: lifecycle.initial, ...(startsElsewhere(byUrn, model, lifecycle.urn) ? { elsewhere: true } : {}) } : {}),
      transitions: transitionsIn(lifecycle, operation.urn),
    })),
  );

const operationFacts = (byUrn: ReadonlyMap<string, DomainModel>, model: DomainModel): OperationFact[] =>
  Object.values(model.operations).map((operation) => {
    const states = stateFacts(byUrn, model, operation);
    return { urn: operation.urn, input: inputLines(model, operation.input), outputs: operation.outputs.map(({ name, value }) => ({ name, valued: value !== undefined })), ...(states.length === 0 ? {} : { states }) };
  });

const ruleFacts = (model: DomainModel): RuleFact[] =>
  Object.values(model.rules).map(({ urn, check }) => {
    const user = Object.values(model.definitions).find(({ rules }) => rules.some(({ rule }) => rule === urn));
    return { urn, check, ...(user === undefined ? {} : { definition: user.urn }) };
  });

export const factsOf = ({ contract, model, byUrn }: Omit<ContractWithFeatures, "features">): DomainFacts => {
  const used = Object.keys(model.uses).flatMap((urn) => byUrn.get(urn) ?? []);
  const all = [model, ...byUrn.values()];
  const urns = (section: "definitions" | "rules"): string[] => [model, ...used].flatMap((each) => Object.values(each[section]).map(({ urn }) => urn));
  const bounds = boundFacts(byUrn, model);
  return {
    contract,
    operations: operationFacts(byUrn, model),
    used: used.flatMap((each) => operationFacts(byUrn, each)),
    definitions: urns("definitions"),
    rules: ruleFacts(model),
    refusals: urns("rules"),
    conditions: all.flatMap(({ operations }) => Object.values(operations).flatMap(conditionsOf)),
    checks: all.flatMap(({ rules }) => Object.values(rules).map(({ check }) => check)),
    ...(bounds.length === 0 ? {} : { bounds }),
  };
};

export interface FeatureText {
  path: string;
  text: string;
}

export const readFeatures = (texts: FeatureText[], facts: DomainFacts): FeatureFile[] => texts.map(({ path, text }) => ({ path, read: readFeature(text, facts) }));

export const domainsOf = (files: ContractFile[], models: Record<string, DomainModel>, features: ReadonlyMap<string, FeatureText[]>): ContractWithFeatures[] => {
  const byUrn = new Map([coreModel(), ...Object.values(models)].map((model) => [model.contract.urn, model]));
  return files.flatMap(({ name }) => {
    const model = models[name];
    const texts = features.get(name);
    if (model === undefined || texts === undefined) return [];
    const domain = { contract: name, model, byUrn };
    return [{ ...domain, features: readFeatures(texts, factsOf(domain)) }];
  });
};

export const featureProblemLines = (domains: ContractWithFeatures[]): string[] =>
  domains.flatMap(({ features }) => features.flatMap(({ path, read }) => read.problems.flatMap((found) => problemLines(`${path}:${String(found.line)}`, found))));

export const gapLines = (gaps: readonly Gap[]): string[] => gaps.flatMap(({ place, ...gap }) => problemLines(place, gap));

export const coverageLines = (domains: ContractWithFeatures[]): string[] => domains.flatMap((domain) => gapLines(coverageGaps(factsOf(domain), domain.features)));

const WAIVER_EXAMPLE = ["- function: half", '  from: "0"', '  to: "1"', "  occurrence: 1", "  reason: The input is an even number, so its half is always whole."].join("\n");

export const waiverProblemLines = (path: string, malformed: readonly number[]): string[] => malformed.flatMap((line) => problemLines(`${path}:${String(line)}`, { ...problem(0, wellFormedWaiverRule), example: WAIVER_EXAMPLE }));
