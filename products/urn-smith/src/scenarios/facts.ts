export interface OutputFact {
  name: string;
  valued: boolean;
}

export interface TransitionFact {
  from: readonly string[];
  to: readonly string[];
}

export interface StateFact {
  lifecycle: string;
  output: string;
  property: string;
  states: readonly string[];
  holder?: string;
  initial?: readonly string[];
  elsewhere?: boolean;
  transitions: readonly TransitionFact[];
}

export interface OperationFact {
  urn: string;
  input: readonly string[];
  outputs: readonly OutputFact[];
  states?: readonly StateFact[];
}

export interface RuleFact {
  urn: string;
  check: string;
  definition?: string;
}

export interface BoundPlace {
  operation: string;
  path: readonly string[];
}

export interface BoundFact {
  definition: string;
  rule: string;
  bound: string;
  places: readonly BoundPlace[];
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
  bounds?: readonly BoundFact[];
}

export const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

export const featuresFolder = (contract: string): string => contract.replace(/\.contract\.yaml$/u, ".features");

export const featureName = (path: string): string => path.slice(path.lastIndexOf("/") + 1).replace(/\.feature$/u, "");
