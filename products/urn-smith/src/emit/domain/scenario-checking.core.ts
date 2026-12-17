import type { ScenarioCheckingCore } from "./scenario-checking.gen.ts";
import { Failure } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};

export const core: ScenarioCheckingCore = {
  bodyDisagreesCheck: missing("urn:urn-smith:scenario-checking:operation:body-disagrees-check"),
  contractViolationCheck: missing("urn:urn-smith:scenario-checking:operation:contract-violation-check"),
  buildMissingCheck: missing("urn:urn-smith:scenario-checking:operation:build-missing-check"),
  coreMissingCheck: missing("urn:urn-smith:scenario-checking:operation:core-missing-check"),
  coreThrewCheck: missing("urn:urn-smith:scenario-checking:operation:core-threw-check"),
  plainNumberCheck: missing("urn:urn-smith:scenario-checking:operation:plain-number-check"),
  propertyFailedCheck: missing("urn:urn-smith:scenario-checking:operation:property-failed-check"),
  pureCoreCheck: missing("urn:urn-smith:scenario-checking:operation:pure-core-check"),
  scenarioBreaksContractCheck: missing("urn:urn-smith:scenario-checking:operation:scenario-breaks-contract-check"),
  scenarioFailedCheck: missing("urn:urn-smith:scenario-checking:operation:scenario-failed-check"),
  survivingMutantCheck: missing("urn:urn-smith:scenario-checking:operation:surviving-mutant-check"),
  uncoveredBodyCheck: missing("urn:urn-smith:scenario-checking:operation:uncovered-body-check"),
  uncoveredOutputCheck: missing("urn:urn-smith:scenario-checking:operation:uncovered-output-check"),
  unknownStepCheck: missing("urn:urn-smith:scenario-checking:operation:unknown-step-check"),
};
