export interface OutputFact {
  name: string;
  valued: boolean;
}

export interface OperationFact {
  urn: string;
  input: readonly string[];
  outputs: readonly OutputFact[];
}

export interface RuleFact {
  urn: string;
  check: string;
  definition?: string;
}

export interface DomainFacts {
  contract: string;
  operations: readonly OperationFact[];
  used: readonly OperationFact[];
  definitions: readonly string[];
  rules: readonly RuleFact[];
  refusals: readonly string[];
  conditions: readonly string[];
  checks: readonly string[];
}

export const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

export const featuresFolder = (contract: string): string => contract.replace(/\.contract\.yaml$/u, ".features");

export const featureName = (path: string): string => path.slice(path.lastIndexOf("/") + 1).replace(/\.feature$/u, "");
