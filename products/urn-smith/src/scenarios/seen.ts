import type { Scenario } from "../contracts/scenario-checking.generated.ts";
import type { OutputFact } from "./facts.ts";

export interface IssueSeen {
  rule: string;
  at: string;
  message: string;
  fix: string;
}

export interface ValueSeen {
  numbers: readonly string[];
  fault?: string;
  issues: readonly IssueSeen[];
  unwritten: boolean;
  value?: unknown;
}

export interface ErrorSeen {
  message: string;
  operation?: string;
  reason?: string;
  issues: readonly IssueSeen[];
  refused: boolean;
  unwritten: boolean;
}

export interface EndSeen {
  result?: unknown;
  error?: ErrorSeen;
}

export interface CallsSeen {
  first: EndSeen;
  second: EndSeen;
}

export interface PickSeen {
  output?: string;
  error?: ErrorSeen;
}

export interface OperationSeen {
  urn: string;
  outputs: readonly OutputFact[];
  conditions: readonly string[];
  checks: readonly string[];
  definition?: string;
}

export interface ScenarioSeen {
  path: string;
  scenario: Scenario;
  operation: OperationSeen;
  given: () => ValueSeen;
  expected: () => ValueSeen;
  picked: () => PickSeen | undefined;
  calls: () => CallsSeen | undefined;
  kept: (output: string, value: unknown) => ValueSeen;
}

export interface InputSeen {
  text: () => string;
  fits: boolean;
  picked: () => PickSeen | undefined;
  calls: () => CallsSeen;
  kept: (output: string, value: unknown) => ValueSeen;
}

export interface PropertySeen {
  place: string;
  operation: OperationSeen;
  inTime: boolean;
  own: number;
  refused: number;
  made: number;
  inputs: Iterable<InputSeen>;
}
