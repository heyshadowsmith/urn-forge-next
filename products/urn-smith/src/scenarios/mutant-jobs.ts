import { basename, dirname } from "node:path";
import { problemLines } from "../contract/problem-lines.ts";
import { killedMutantRule, neededWaiverRule } from "../contracts/scenario-checking.generated.ts";
import { camel } from "../emit/typescript/names.ts";
import { pathFrom } from "../paths.ts";
import type { ChangedScope } from "./changed.ts";
import { operationGaps } from "./coverage.ts";
import { type ContractWithFeatures, factsOf } from "./domains.ts";
import { changeOf, type Mutant, mutantsOf } from "./mutate.ts";
import { nearestTo, turnsOf } from "./nearest.ts";
import { problem } from "./read.ts";
import type { Waiver } from "./waivers.ts";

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

export const waives = (waiver: Waiver, mutant: Mutant): boolean =>
  waiver.function === mutant.function && waiver.from === mutant.from && waiver.to === mutant.to && waiver.occurrence === mutant.occurrence;

const unneeded = (waiversPath: string, waiver: Waiver): string[] => problemLines(`${waiversPath}:${String(waiver.line)}`, problem(0, neededWaiverRule));

export const foundMutants = (domain: ContractWithFeatures, troubled: Set<string>, files: GradedFile[], implementation: string, waivers: Waiver[], waiversPath: string): FoundMutants => {
  const gaps = new Set(operationGaps(factsOf(domain), domain.features).map(({ operation }) => operation));
  const graded = new Map<string, string>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    if (!troubled.has(operation.urn) && !gaps.has(operation.urn)) graded.set(camel(name), operation.urn);
  }
  const lines: string[] = [];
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

export interface Probed {
  tried: number;
  every?: boolean;
  found?: { name: string; input: string };
}

const ENOUGH_TRIED = 20;

const looksEqual = (probed: Probed | undefined): boolean => probed !== undefined && probed.found === undefined && probed.tried > 0 && (probed.every === true || probed.tried >= ENOUGH_TRIED);

const equalNote = (place: string, mutant: Mutant, { tried }: Probed): string[] => [`${place} gave the same answers after a change`, `  change: ${changeOf(mutant)}`, `  tried: ${counted(tried)}`];

const counted = (tried: number): string => (tried === 1 ? "1 generated input" : `${String(tried)} generated inputs`);

const survivorTold = (place: string, mutant: Mutant, probed: Probed | undefined): string[] => {
  const change = `  change: ${changeOf(mutant)}`;
  if (probed?.found !== undefined) {
    const { name, input } = probed.found;
    return [...problemLines(place, { ...problem(0, killedMutantRule), fix: `Add a scenario of ${name} with this input, or one like it, and the answer that the contract gives` }), change, `  input: ${input}`];
  }
  if (probed === undefined || probed.tried === 0) return [...problemLines(place, problem(0, killedMutantRule)), change];
  return [
    ...problemLines(place, problem(0, killedMutantRule)),
    change,
    `  tried: ${counted(probed.tried)}, with the same ${probed.tried === 1 ? "answer" : "answers"}`,
  ];
};

export const survivorLines = (tasks: MutantTask[], survived: boolean[], waived: ReadonlyMap<Mutant, Waiver>, waiversPath: string, probed: ReadonlyMap<number, Probed>): { lines: string[]; notes: string[] } => {
  const lines: string[] = [];
  const notes: string[] = [];
  for (const [index, { file, mutant }] of tasks.entries()) {
    const waiver = waived.get(mutant);
    const place = `${file.shown}:${String(mutant.line)}`;
    if (waiver === undefined) {
      const tried = probed.get(index);
      if (survived[index] !== true) continue;
      if (tried !== undefined && looksEqual(tried)) notes.push(...equalNote(place, mutant, tried));
      else lines.push(...survivorTold(place, mutant, tried));
    } else if (survived[index] === true) notes.push(`${waiversPath}:${String(waiver.line)} waives a change to ${place}`, `  change: ${changeOf(mutant)}`, `  reason: ${waiver.reason}`);
    else lines.push(...unneeded(waiversPath, waiver));
  }
  return { lines, notes };
};
