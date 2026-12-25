import type { Gap } from "../scenarios/coverage.ts";
import { problemsOfFeatures } from "../scenarios/features.ts";
import { readFeature } from "../scenarios/read.ts";
import { problemsOfRun } from "../scenarios/replay.ts";
import { waiversIn } from "../scenarios/waivers.ts";
import { type DomainFeatures, type FeatureCheckInput, FeatureReadSchema, type FoundProblems, FoundProblemsSchema, type RunCheckInput, type ScenarioCheckingImplementation, WaiversReadSchema, type ThenStep, type WhenStep } from "./scenario-checking.generated.ts";
import { Decimal, parseOrFail } from "./runtime.ts";

const givenOf = (when: WhenStep): string | undefined => (when.kind === "run" ? when.input : when.value);

const expectedOf = (then: ThenStep): string | undefined => {
  switch (then.kind) {
    case "output":
      return then.expected;
    case "no-value-output":
    case "input-refused":
    case "value-refused":
    case "fails":
      return undefined;
  }
};

const OPERATION = "urn:urn-smith:scenario-checking:operation:";

const RULE = "urn:urn-smith:scenario-checking:rule:";

const problemsIn = ({ facts, texts }: DomainFeatures): Gap[] => problemsOfFeatures(facts, Object.entries(texts).map(([path, lines]) => ({ path, text: lines.join("\n") })));

const holds =
  (rule: string) =>
  ({ value }: FeatureCheckInput): boolean =>
    !problemsIn(value).some((found) => found.rule === `${RULE}${rule}`);

const runHolds =
  (rule: string) =>
  ({ value }: RunCheckInput): boolean =>
    !problemsOfRun(value).some((found) => found.rule === `${RULE}${rule}`);

const foundProblems = (found: readonly (Gap & { details?: string[] })[], operation: string): FoundProblems =>
  parseOrFail(FoundProblemsSchema, found.map(({ example, ...each }) => ({ ...each, ...(example === undefined ? {} : { example: example.split("\n") }) })), `${OPERATION}${operation}`);

const decimal = (value: number): Decimal => Decimal.of(`${value}`);

export const implementation: ScenarioCheckingImplementation = {
  scenarioShapeCheck: ({ value: { when, then } }) => givenOf(when) !== undefined && (then.kind !== "output" || then.expected !== undefined) && (when.kind === "check") === (then.kind === "value-refused"),
  filledInputCheck: ({ value: { when } }) => givenOf(when) !== "",
  filledScenarioCheck: ({ value: { then } }) => expectedOf(then) !== "",
  outputKeepsRulesCheck: runHolds("output-keeps-rules"),
  builtFilesPresentCheck: runHolds("built-files-present"),
  builtFilesLoadCheck: runHolds("built-files-load"),
  implementationPresentCheck: runHolds("implementation-present"),
  implementationReturnsCheck: runHolds("implementation-returns"),
  sameOutputCheck: runHolds("same-output"),
  plainNumberCheck: holds("plain-number"),
  generatedInputsPassCheck: runHolds("generated-inputs-pass"),
  enoughGeneratedInputsCheck: runHolds("enough-generated-inputs"),
  inputsInTimeCheck: runHolds("inputs-in-time"),
  pureImplementationCheck: runHolds("pure-implementation"),
  stepValueFitsTypeCheck: runHolds("step-value-fits-type"),
  passingScenarioCheck: runHolds("passing-scenario"),
  killedMutantCheck: runHolds("killed-mutant"),
  wellFormedWaiverCheck: ({ value }) => waiversIn(value).malformed.length === 0,
  neededWaiverCheck: runHolds("needed-waiver"),
  coveredConditionCheck: holds("covered-condition"),
  coveredOutputCheck: holds("covered-output"),
  coveredRuleCheck: holds("covered-rule"),
  knownStepCheck: holds("known-step"),
  problemsOfFeatures: ({ value }) => foundProblems(problemsIn(value), "problems-of-features"),
  problemsOfRun: ({ value }) => foundProblems(problemsOfRun(value), "problems-of-run"),
  featureInText: ({ facts, lines }) => parseOrFail(FeatureReadSchema, { feature: readFeature(lines.join("\n"), facts).feature }, `${OPERATION}feature-in-text`),
  waiversInFile: ({ value }) => {
    const { waivers, malformed } = waiversIn(value);
    return parseOrFail(WaiversReadSchema, { waivers: waivers.map((waiver) => ({ ...waiver, line: decimal(waiver.line), occurrence: decimal(waiver.occurrence) })), malformed: malformed.map(decimal) }, `${OPERATION}waivers-in-file`);
  },
};
