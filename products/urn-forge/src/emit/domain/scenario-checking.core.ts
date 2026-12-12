import type { ScenarioCheckingCore } from "./scenario-checking.gen.ts";
import { Failure } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};

export const core: ScenarioCheckingCore = {
  bodyDisagreesCheck: missing("urn:urn-forge:scenario-checking:operation:body-disagrees-check"),
  contractViolationCheck: missing("urn:urn-forge:scenario-checking:operation:contract-violation-check"),
  coreMissingCheck: missing("urn:urn-forge:scenario-checking:operation:core-missing-check"),
  coreThrewCheck: missing("urn:urn-forge:scenario-checking:operation:core-threw-check"),
  propertyFailedCheck: missing("urn:urn-forge:scenario-checking:operation:property-failed-check"),
  scenarioBreaksContractCheck: missing("urn:urn-forge:scenario-checking:operation:scenario-breaks-contract-check"),
  scenarioFailedCheck: missing("urn:urn-forge:scenario-checking:operation:scenario-failed-check"),
  survivingMutantCheck: missing("urn:urn-forge:scenario-checking:operation:surviving-mutant-check"),
  uncoveredBodyCheck: missing("urn:urn-forge:scenario-checking:operation:uncovered-body-check"),
  uncoveredOutputCheck: missing("urn:urn-forge:scenario-checking:operation:uncovered-output-check"),
  unknownStepCheck: missing("urn:urn-forge:scenario-checking:operation:unknown-step-check"),
};
