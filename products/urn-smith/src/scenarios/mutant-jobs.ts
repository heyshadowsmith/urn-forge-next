import { basename, dirname } from "node:path";
import { problemLines } from "../contract/problem-lines.ts";
import { killedMutantRule, neededWaiverRule, wellFormedWaiverRule } from "../contracts/scenario-checking.generated.ts";
import { camel } from "../emit/typescript/names.ts";
import { pathFrom } from "../paths.ts";
import type { ChangedScope } from "./changed.ts";
import { operationGaps } from "./coverage.ts";
import { type ContractWithFeatures, factsOf } from "./domains.ts";
import { changeOf, type Mutant, mutantsOf } from "./mutate.ts";
import { nearestTo, turnsOf } from "./nearest.ts";
import { problem } from "./read.ts";
import { type Waiver, type WaiversRead } from "./waivers.ts";

export interface GradedFile {
  path: string;
  shown: string;
  text: string;
  own: boolean;
}

interface FoundMutant {
  file: GradedFile;
  mutant: Mutant;
}

export interface FoundMutants {
  lines: string[];
  graded: Map<string, string>;
  mutants: FoundMutant[];
  waived: Map<Mutant, Waiver>;
}

export interface MutantTask {
  file: GradedFile;
  mutant: Mutant;
  turns: string[][];
  scope: string[];
  key: string;
}

const WAIVER_EXAMPLE = ["- function: half", '  from: "0"', '  to: "1"', "  occurrence: 1", "  reason: The input is an even number, so its half is always whole."].join("\n");

export const waives = (waiver: Waiver, mutant: Mutant): boolean =>
  waiver.function === mutant.function && waiver.from === mutant.from && waiver.to === mutant.to && waiver.occurrence === mutant.occurrence;

const unneeded = (waiversPath: string, waiver: Waiver): string[] => problemLines(`${waiversPath}:${String(waiver.line)}`, problem(0, neededWaiverRule));

export const foundMutants = (domain: ContractWithFeatures, troubled: Set<string>, files: GradedFile[], implementation: string, { waivers, malformed }: WaiversRead, waiversPath: string): FoundMutants => {
  const gaps = new Set(operationGaps(factsOf(domain), domain.features).map(({ operation }) => operation));
  const graded = new Map<string, string>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    if (!troubled.has(operation.urn) && !gaps.has(operation.urn)) graded.set(camel(name), operation.urn);
  }
  const lines = malformed.flatMap((line) => problemLines(`${waiversPath}:${String(line)}`, { ...problem(0, wellFormedWaiverRule), example: WAIVER_EXAMPLE }));
  const mutants = files.flatMap((file) => mutantsOf(file.text).map((mutant) => ({ file, mutant })));
  const waived = new Map<Mutant, Waiver>();
  for (const waiver of waivers) {
    const path = pathFrom(dirname(implementation), waiver.file ?? basename(implementation));
    const found = mutants.find(({ file, mutant }) => file.path === path && waives(waiver, mutant));
    if (found === undefined || waived.has(found.mutant)) lines.push(...unneeded(waiversPath, waiver));
    else waived.set(found.mutant, waiver);
  }
  return { lines, graded, mutants, waived };
};

export const mutantTasks = ({ graded, mutants, waived }: FoundMutants, implementation: string, changed: ChangedScope, touched: ReadonlyMap<string, Set<number>>): MutantTask[] => {
  const nearest = nearestTo(implementation);
  return mutants.flatMap(({ file, mutant }) => {
    const owned = file.own && mutant.operation;
    const operation = owned ? graded.get(mutant.function) : undefined;
    if (owned && operation === undefined) return [];
    const isChanged = operation === undefined ? touched.get(file.path)?.has(mutant.line) === true : changed.operations.has(operation);
    if (!isChanged && !waived.has(mutant)) return [];
    const scope = operation === undefined ? [...graded.values()] : [operation];
    const turns = turnsOf(scope, file.own && !owned ? nearest(mutant.line).flatMap((name) => graded.get(name) ?? []) : []);
    return [{ file, mutant, turns, scope, key: scope.join(" ") }];
  });
};

export const survivorLines = (tasks: MutantTask[], survived: boolean[], waived: ReadonlyMap<Mutant, Waiver>, waiversPath: string): { lines: string[]; notes: string[] } => {
  const lines: string[] = [];
  const notes: string[] = [];
  for (const [index, { file, mutant }] of tasks.entries()) {
    const waiver = waived.get(mutant);
    const place = `${file.shown}:${String(mutant.line)}`;
    if (waiver === undefined) {
      if (survived[index] === true) lines.push(...problemLines(place, problem(0, killedMutantRule)), `  change: ${changeOf(mutant)}`);
    } else if (survived[index] === true) notes.push(`${waiversPath}:${String(waiver.line)} waives a change to ${place}`, `  change: ${changeOf(mutant)}`, `  reason: ${waiver.reason}`);
    else lines.push(...unneeded(waiversPath, waiver));
  }
  return { lines, notes };
};
