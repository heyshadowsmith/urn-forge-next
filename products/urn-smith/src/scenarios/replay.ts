import { Decimal } from "../contracts/runtime.ts";
import type { CallsSeen as CallFacts, EndSeen as EndFacts, InputSeen as InputFacts, MutationSeen, PickSeen as PickFacts, PropertySeen as PropertyFacts, RunSeen, ScenarioSeen as ScenarioFacts, UseSeen as UseFacts, ValueSeen as ValueFacts } from "../contracts/scenario-checking.generated.ts";
import { readYaml, YamlNumber } from "../contracts/yaml.ts";
import { loadProblems, missingProblems, unwrittenProblem } from "./folder.ts";
import type { CallsSeen, EndSeen, InputSeen, PickSeen, PropertySeen, ScenarioSeen, ValueSeen } from "./seen.ts";
import { malformedProblems, survivorProblems, waivedMutants } from "./survivors.ts";
import { firstOnEachLine, impureProblem, type RefusedUse, verdictOfUse } from "./uses.ts";
import { type Found, problemsOf, propertyVerdict, scenarioVerdict } from "./verdict.ts";

const withDecimals = (value: unknown): unknown => {
  if (value instanceof YamlNumber) return Decimal.read(value.source);
  if (Array.isArray(value)) return value.map(withDecimals);
  return value !== null && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withDecimals(item)])) : value;
};

const valueIn = (text: string): unknown => withDecimals(readYaml(text).value);

const FITS: ValueSeen = { numbers: [], issues: [], unwritten: false };

const valueOfFacts = (facts: ValueFacts | undefined, value: unknown): ValueSeen => ({ ...(facts ?? FITS), value });

const endOf = (end: EndFacts): EndSeen => (end.kind === "gave" ? { result: valueIn(end.result) } : { error: end });

const pickOf = (pick: PickFacts | undefined): PickSeen | undefined => (pick?.kind === "threw" ? { error: pick } : pick);

const callsOf = ({ first, second }: CallFacts): CallsSeen => ({ first: endOf(first), second: endOf(second) });

const scenarioOf = ({ path, scenario, operation, given, expected, picked, calls, kept }: ScenarioFacts): ScenarioSeen => ({
  path,
  scenario,
  operation,
  given: () => given,
  expected: () => valueOfFacts(expected, scenario.then.kind === "output" ? valueIn(scenario.then.expected!) : undefined),
  picked: () => pickOf(picked),
  calls: () => (calls === undefined ? undefined : callsOf(calls)),
  kept: (_output, value) => valueOfFacts(kept, value),
});

const inputOf = ({ text, fits, picked, calls, kept }: InputFacts): InputSeen => ({ text: () => text, fits, picked: () => pickOf(picked), calls: () => callsOf(calls), kept: (_output, value) => valueOfFacts(kept, value) });

const numberOf = (decimal: Decimal): number => Number(decimal.toString());

const propertyOf = ({ own, refused, made, inputs, "in-time": inTime, ...facts }: PropertyFacts): PropertySeen => ({ ...facts, inTime, own: numberOf(own), refused: numberOf(refused), made: numberOf(made), inputs: inputs.map(inputOf) });

const mutationProblems = ({ "waivers-file": file, malformed, waivers, mutants }: MutationSeen): Found[] => {
  const seen = mutants.map(({ line, occurrence, ...mutant }) => ({ ...mutant, line: numberOf(line), occurrence: numberOf(occurrence) }));
  const named = waivers.map(({ path, waiver: { line, occurrence, ...waiver } }) => ({ ...waiver, path, line: numberOf(line), occurrence: numberOf(occurrence) }));
  const { found, waived } = waivedMutants(file, named, seen);
  const ran = seen.flatMap((mutant) => (mutant.survived === undefined ? [] : [{ mutant, survived: mutant.survived }]));
  return [...malformedProblems(file, malformed.map(numberOf)), ...found, ...survivorProblems(file, ran, waived)];
};

const useProblems = (uses: readonly UseFacts[]): Found[] => {
  const refused = uses.flatMap(({ path, line, text, use }): RefusedUse[] => (verdictOfUse(use) === "refused" ? [{ path, line: numberOf(line), text }] : []));
  return firstOnEachLine(refused).map(impureProblem);
};

export const problemsOfRun = ({ folder: { folder, contract, built, loads, unwritten }, uses, scenarios, properties, mutation }: RunSeen): Found[] => [
  ...missingProblems(folder, contract, built),
  ...loadProblems(loads),
  ...useProblems(uses),
  ...scenarios.flatMap((facts) => problemsOf(scenarioVerdict(scenarioOf(facts)))),
  ...properties.flatMap((facts) => problemsOf(propertyVerdict(propertyOf(facts)))),
  ...unwritten.map(({ path, operations }) => unwrittenProblem(path, operations)),
  ...mutationProblems(mutation),
];
