import { killedMutantRule, neededWaiverRule, wellFormedWaiverRule } from "../contracts/scenario-checking.generated.ts";
import { type Found, foundAt } from "./verdict.ts";
import type { Waiver } from "./waivers.ts";

export interface MutantSeen {
  path: string;
  shown: string;
  line: number;
  function: string;
  from: string;
  to: string;
  occurrence: number;
}

export interface WaiverSeen extends Waiver {
  path: string;
}

const WAIVER_EXAMPLE = ["- function: half", '  from: "0"', '  to: "1"', "  occurrence: 1", "  reason: The input is an even number, so its half is always whole."].join("\n");

export const waives = (waiver: WaiverSeen, mutant: MutantSeen): boolean =>
  waiver.path === mutant.path && waiver.function === mutant.function && waiver.from === mutant.from && waiver.to === mutant.to && waiver.occurrence === mutant.occurrence;

const unneeded = (waiversPath: string, { line }: Waiver): Found => foundAt(`${waiversPath}:${line}`, neededWaiverRule);

export const changeOf = ({ from, to }: MutantSeen): string => `  change: \`${from}\` to \`${to}\``;

export const malformedProblems = (waiversPath: string, lines: readonly number[]): Found[] => lines.map((line) => foundAt(`${waiversPath}:${line}`, wellFormedWaiverRule, [], { example: WAIVER_EXAMPLE }));

export const waivedMutants = <M extends MutantSeen>(waiversPath: string, waivers: readonly WaiverSeen[], mutants: readonly M[]): { found: Found[]; waived: Map<M, Waiver> } => {
  const found: Found[] = [];
  const waived = new Map<M, Waiver>();
  for (const waiver of waivers) {
    const mutant = mutants.find((each) => waives(waiver, each));
    if (mutant === undefined || waived.has(mutant)) found.push(unneeded(waiversPath, waiver));
    else waived.set(mutant, waiver);
  }
  return { found, waived };
};

export const survivorProblems = <M extends MutantSeen>(waiversPath: string, ran: readonly { mutant: M; survived: boolean }[], waived: ReadonlyMap<M, Waiver>): Found[] =>
  ran.flatMap(({ mutant, survived }) => {
    const waiver = waived.get(mutant);
    if (waiver !== undefined) return survived ? [] : [unneeded(waiversPath, waiver)];
    return survived ? [foundAt(`${mutant.shown}:${mutant.line}`, killedMutantRule, [changeOf(mutant)])] : [];
  });
