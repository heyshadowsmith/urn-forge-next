import type { Gap } from "../scenarios/coverage.ts";
import { problemsOfFeatures } from "../scenarios/features.ts";
import { readFeature } from "../scenarios/read.ts";
import { waiversIn } from "../scenarios/waivers.ts";
import { type DomainFeatures, type FeatureCheckInput, FeatureReadSchema, FoundProblemsSchema, type ScenarioCheckingImplementation, WaiversReadSchema, type WhenStep } from "./scenario-checking.generated.ts";
import { Decimal, Failure, parseOrFail } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};

const givenOf = (when: WhenStep): string | undefined => (when.kind === "run" ? when.input : when.value);

const OPERATION = "urn:urn-smith:scenario-checking:operation:";

const RULE = "urn:urn-smith:scenario-checking:rule:";

const problemsIn = ({ facts, texts }: DomainFeatures): Gap[] => problemsOfFeatures(facts, Object.entries(texts).map(([path, lines]) => ({ path, text: lines.join("\n") })));

const holds =
  (rule: string) =>
  ({ value }: FeatureCheckInput): boolean =>
    !problemsIn(value).some((found) => found.rule === `${RULE}${rule}`);

const decimal = (value: number): Decimal => Decimal.of(`${value}`);

export const implementation: ScenarioCheckingImplementation = {
  scenarioShapeCheck: ({ value: { when, then } }) => givenOf(when) !== undefined && (then.kind !== "output" || then.expected !== undefined) && (when.kind === "check") === (then.kind === "value-refused"),
  filledInputCheck: ({ value: { when } }) => givenOf(when) !== "",
  filledScenarioCheck: ({ value: { then } }) => then.kind !== "output" || then.expected !== "",
  outputKeepsRulesCheck: missing("urn:urn-smith:scenario-checking:operation:output-keeps-rules-check"),
  builtFilesPresentCheck: missing("urn:urn-smith:scenario-checking:operation:built-files-present-check"),
  builtFilesLoadCheck: missing("urn:urn-smith:scenario-checking:operation:built-files-load-check"),
  implementationPresentCheck: missing("urn:urn-smith:scenario-checking:operation:implementation-present-check"),
  implementationReturnsCheck: missing("urn:urn-smith:scenario-checking:operation:implementation-returns-check"),
  sameOutputCheck: missing("urn:urn-smith:scenario-checking:operation:same-output-check"),
  plainNumberCheck: holds("plain-number"),
  generatedInputsPassCheck: missing("urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check"),
  enoughGeneratedInputsCheck: missing("urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check"),
  inputsInTimeCheck: missing("urn:urn-smith:scenario-checking:operation:inputs-in-time-check"),
  pureImplementationCheck: missing("urn:urn-smith:scenario-checking:operation:pure-implementation-check"),
  stepValueFitsTypeCheck: missing("urn:urn-smith:scenario-checking:operation:step-value-fits-type-check"),
  passingScenarioCheck: missing("urn:urn-smith:scenario-checking:operation:passing-scenario-check"),
  killedMutantCheck: missing("urn:urn-smith:scenario-checking:operation:killed-mutant-check"),
  wellFormedWaiverCheck: ({ value }) => waiversIn(value).malformed.length === 0,
  neededWaiverCheck: missing("urn:urn-smith:scenario-checking:operation:needed-waiver-check"),
  coveredConditionCheck: holds("covered-condition"),
  coveredOutputCheck: holds("covered-output"),
  coveredRuleCheck: holds("covered-rule"),
  knownStepCheck: holds("known-step"),
  problemsOfFeatures: ({ value }) => parseOrFail(FoundProblemsSchema, problemsIn(value).map(({ example, ...found }) => ({ ...found, ...(example === undefined ? {} : { example: example.split("\n") }) })), `${OPERATION}problems-of-features`),
  featureInText: ({ facts, lines }) => parseOrFail(FeatureReadSchema, { feature: readFeature(lines.join("\n"), facts).feature }, `${OPERATION}feature-in-text`),
  waiversInFile: ({ value }) => {
    const { waivers, malformed } = waiversIn(value);
    return parseOrFail(WaiversReadSchema, { waivers: waivers.map((waiver) => ({ ...waiver, line: decimal(waiver.line), occurrence: decimal(waiver.occurrence) })), malformed: malformed.map(decimal) }, `${OPERATION}waivers-in-file`);
  },
};
