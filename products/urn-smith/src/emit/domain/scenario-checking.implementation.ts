import type { ScenarioCheckingImplementation } from "./scenario-checking.generated.ts";
import { Failure } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};

export const implementation: ScenarioCheckingImplementation = {
  bodyDisagreesCheck: missing("urn:urn-smith:scenario-checking:operation:body-disagrees-check"),
  contractViolationCheck: missing("urn:urn-smith:scenario-checking:operation:contract-violation-check"),
  buildMissingCheck: missing("urn:urn-smith:scenario-checking:operation:build-missing-check"),
  implementationPresentCheck: missing("urn:urn-smith:scenario-checking:operation:implementation-present-check"),
  implementationReturnsCheck: missing("urn:urn-smith:scenario-checking:operation:implementation-returns-check"),
  plainNumberCheck: missing("urn:urn-smith:scenario-checking:operation:plain-number-check"),
  propertyFailedCheck: missing("urn:urn-smith:scenario-checking:operation:property-failed-check"),
  pureImplementationCheck: missing("urn:urn-smith:scenario-checking:operation:pure-implementation-check"),
  scenarioBreaksContractCheck: missing("urn:urn-smith:scenario-checking:operation:scenario-breaks-contract-check"),
  scenarioFailedCheck: missing("urn:urn-smith:scenario-checking:operation:scenario-failed-check"),
  survivingMutantCheck: missing("urn:urn-smith:scenario-checking:operation:surviving-mutant-check"),
  uncoveredBodyCheck: missing("urn:urn-smith:scenario-checking:operation:uncovered-body-check"),
  uncoveredOutputCheck: missing("urn:urn-smith:scenario-checking:operation:uncovered-output-check"),
  unknownStepCheck: missing("urn:urn-smith:scenario-checking:operation:unknown-step-check"),
};
