import type { ScenarioCheckingImplementation, WhenStep } from "./scenario-checking.generated.ts";
import { Failure } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};

const givenOf = (when: WhenStep): string | undefined => (when.kind === "run" ? when.input : when.value);

export const implementation: ScenarioCheckingImplementation = {
  scenarioShapeCheck: ({ value: { when, then } }) => givenOf(when) !== undefined && (then.kind !== "output" || then.expected !== undefined) && (when.kind === "check") === (then.kind === "value-refused"),
  filledInputCheck: ({ value: { when } }) => givenOf(when) !== "",
  filledScenarioCheck: ({ value: { then } }) => then.kind !== "output" || then.expected !== "",
  scenarioMatchesCompiledBodyCheck: missing("urn:urn-smith:scenario-checking:operation:scenario-matches-compiled-body-check"),
  outputKeepsRulesCheck: missing("urn:urn-smith:scenario-checking:operation:output-keeps-rules-check"),
  builtFilesPresentCheck: missing("urn:urn-smith:scenario-checking:operation:built-files-present-check"),
  builtFilesLoadCheck: missing("urn:urn-smith:scenario-checking:operation:built-files-load-check"),
  implementationPresentCheck: missing("urn:urn-smith:scenario-checking:operation:implementation-present-check"),
  implementationReturnsCheck: missing("urn:urn-smith:scenario-checking:operation:implementation-returns-check"),
  plainNumberCheck: missing("urn:urn-smith:scenario-checking:operation:plain-number-check"),
  generatedInputsPassCheck: missing("urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check"),
  inputsInTimeCheck: missing("urn:urn-smith:scenario-checking:operation:inputs-in-time-check"),
  pureImplementationCheck: missing("urn:urn-smith:scenario-checking:operation:pure-implementation-check"),
  stepValueFitsTypeCheck: missing("urn:urn-smith:scenario-checking:operation:step-value-fits-type-check"),
  passingScenarioCheck: missing("urn:urn-smith:scenario-checking:operation:passing-scenario-check"),
  killedMutantCheck: missing("urn:urn-smith:scenario-checking:operation:killed-mutant-check"),
  wellFormedWaiverCheck: missing("urn:urn-smith:scenario-checking:operation:well-formed-waiver-check"),
  neededWaiverCheck: missing("urn:urn-smith:scenario-checking:operation:needed-waiver-check"),
  compiledBodyCoveredCheck: missing("urn:urn-smith:scenario-checking:operation:compiled-body-covered-check"),
  coveredConditionCheck: missing("urn:urn-smith:scenario-checking:operation:covered-condition-check"),
  coveredOutputCheck: missing("urn:urn-smith:scenario-checking:operation:covered-output-check"),
  coveredRuleCheck: missing("urn:urn-smith:scenario-checking:operation:covered-rule-check"),
  knownStepCheck: missing("urn:urn-smith:scenario-checking:operation:known-step-check"),
};
