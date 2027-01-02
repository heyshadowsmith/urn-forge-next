export type {
  UncheckedBoundFact as BoundFact,
  UncheckedBoundPlace as BoundPlace,
  UncheckedDomainFacts as DomainFacts,
  UncheckedOperationFact as OperationFact,
  UncheckedRuleFact as RuleFact,
  UncheckedStateFact as StateFact,
} from "../contracts/scenario-checking.generated.ts";

export const featuresFolder = (contract: string): string => contract.replace(/\.contract\.yaml$/u, ".features");

export const featureName = (path: string): string => path.slice(path.lastIndexOf("/") + 1).replace(/\.feature$/u, "");
