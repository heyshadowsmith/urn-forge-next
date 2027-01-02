import { closest, nearestTold } from "../contract/closest.ts";
import type { ProblemWithoutSeverity } from "../contract/problem.ts";
import { CORE, nameOf } from "../model/parts.ts";

export interface Told extends Partial<Omit<ProblemWithoutSeverity, "path" | "rule">> {
  fix?: string;
}

const STEP_FORMS = [
  'When I run "<operation URN>" with:',
  'When I check a "<definition URN>" with:',
  'Then the output is "<output>":',
  'Then the output is "<output>"',
  'Then the input is refused by "<rule URN>"',
  'Then the value is refused by "<rule URN>"',
  "Then the run fails",
  'Then the run fails with the reason "<reason>"',
];

export const nearestOf = (given: string, names: readonly string[]): string | undefined => {
  const near = names.find((name) => nameOf(name) === nameOf(given)) ?? closest(nameOf(given), names.map(nameOf));
  return names.find((name) => name === near || nameOf(name) === near);
};

export const choiceTold = (given: string, names: readonly string[]): Told => {
  const nearest = nearestOf(given, names);
  return { found: given, ...(nearest === undefined ? { allowed: names.join(", ") } : { nearest }) };
};

const COUNTS: Record<number, string> = { 2: "two", 6: "six" };

const words = (line: string): string => line.replace(/"[^"]*"?/gu, "").toLowerCase();

export const stepTold = (line: string): Told => {
  const wanted = closest(words(line), STEP_FORMS.map(words));
  const nearest = STEP_FORMS.find((step) => words(step) === wanted);
  const [first] = line.split(" ");
  const alike = STEP_FORMS.filter((step) => step.startsWith(`${first!} `));
  return { message: `Must be one of the ${alike.length === 0 ? "eight" : `${COUNTS[alike.length]!} ${first!}`} steps`, found: line, allowed: (alike.length === 0 ? STEP_FORMS : alike).join(" | "), ...nearestTold(nearest) };
};

export const partTold = (section: string, given: string, urns: readonly string[]): Told => {
  const own = urns.filter((urn) => !urn.startsWith(`${CORE}:`));
  return { message: `Must name ${section === "operations" ? "an operation" : `a ${section.slice(0, -1)}`} that exists`, ...choiceTold(given, given.startsWith(`${CORE}:`) || own.length === 0 ? urns : own) };
};
