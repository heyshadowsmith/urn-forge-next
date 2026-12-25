import { basename, dirname } from "node:path";
import { camel } from "../emit/typescript/part-name.ts";
import { pathFrom } from "../paths.ts";
import type { ChangedScope } from "./changed.ts";
import { operationGaps } from "./coverage.ts";
import { type ContractWithFeatures, factsOf } from "./domains.ts";
import { type Mutant, mutantsOf } from "./mutate.ts";
import { nearestTo, turnsOf } from "./nearest.ts";
import { changeOf, malformedProblems, type MutantSeen, waivedMutants } from "./survivors.ts";
import type { Found } from "./verdict.ts";
import { type Waiver, type WaiversRead } from "./waivers.ts";

export interface GradedFile {
  path: string;
  shown: string;
  text: string;
  own: boolean;
}

export interface FoundMutant extends MutantSeen {
  file: GradedFile;
  mutant: Mutant;
}

export interface FoundMutants {
  found: Found[];
  graded: Map<string, string>;
  mutants: FoundMutant[];
  waived: Map<FoundMutant, Waiver>;
}

export interface MutantTask {
  mutant: FoundMutant;
  turns: string[][];
  scope: string[];
  key: string;
}

export const foundMutants = (domain: ContractWithFeatures, troubled: Set<string>, files: GradedFile[], implementation: string, { waivers, malformed }: WaiversRead, waiversPath: string): FoundMutants => {
  const gaps = new Set(operationGaps(factsOf(domain), domain.features).map(({ operation }) => operation));
  const graded = new Map<string, string>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    if (!troubled.has(operation.urn) && !gaps.has(operation.urn)) graded.set(camel(name), operation.urn);
  }
  const mutants = files.flatMap((file) => mutantsOf(file.text).map(({ source, operation, ...mutant }): FoundMutant => ({ ...mutant, path: file.path, shown: file.shown, file, mutant: { ...mutant, source, operation } })));
  const named = waivers.map((waiver) => ({ ...waiver, path: pathFrom(dirname(implementation), waiver.file ?? basename(implementation)) }));
  const { found, waived } = waivedMutants(waiversPath, named, mutants);
  return { found: [...malformedProblems(waiversPath, malformed), ...found], graded, mutants, waived };
};

export const mutantTasks = ({ graded, mutants, waived }: FoundMutants, implementation: string, changed: ChangedScope, touched: ReadonlyMap<string, Set<number>>): MutantTask[] => {
  const nearest = nearestTo(implementation);
  return mutants.flatMap((each) => {
    const { file, mutant } = each;
    const owned = file.own && mutant.operation;
    const operation = owned ? graded.get(mutant.function) : undefined;
    if (owned && operation === undefined) return [];
    const isChanged = operation === undefined ? touched.get(file.path)?.has(mutant.line) === true : changed.operations.has(operation);
    if (!isChanged && !waived.has(each)) return [];
    const scope = operation === undefined ? [...graded.values()] : [operation];
    const turns = turnsOf(scope, file.own && !owned ? nearest(mutant.line).flatMap((name) => graded.get(name) ?? []) : []);
    return [{ mutant: each, turns, scope, key: scope.join(" ") }];
  });
};

export const waiverNotes = (waiversPath: string, ran: readonly { mutant: FoundMutant; survived: boolean }[], waived: ReadonlyMap<FoundMutant, Waiver>): string[] =>
  ran.flatMap(({ mutant, survived }) => {
    const waiver = waived.get(mutant);
    return survived && waiver !== undefined ? [`${waiversPath}:${waiver.line} waives a change to ${mutant.shown}:${mutant.line}`, changeOf(mutant), `  reason: ${waiver.reason}`] : [];
  });
