import { firstStateIssue, nextStateIssue, valueOf } from "../contracts/runtime.ts";
import { listedTransitionRule, type UncheckedScenario, type UncheckedThenStep, type UncheckedWhenStep } from "../contracts/scenario-checking.generated.ts";
import { readYaml } from "../contracts/yaml.ts";
import { type DomainFacts, type OperationFact, type StateFact } from "./facts.ts";
import type { FeatureProblem } from "./read.ts";

export const stateIn = ({ property, states }: StateFact, value: unknown): string | undefined => states.find((state) => state === valueOf(value, property));

const subjectIn = ({ holder }: StateFact, input: unknown): unknown => (holder === undefined ? input : valueOf(input, holder));

export const stateBefore = (fact: StateFact, input: string): string | undefined => stateIn(fact, subjectIn(fact, readYaml(input).value));

const unlistedIn = (operation: OperationFact, fact: StateFact, input: unknown, expected: unknown): string | undefined => {
  const { lifecycle, property, transitions, initial } = fact;
  const before = subjectIn(fact, input);
  const from = stateIn(fact, before);
  const to = stateIn(fact, expected);
  const rule = { operation: operation.urn, lifecycle, property };
  if (to === undefined) return undefined;
  if (initial !== undefined) return firstStateIssue(expected, { ...rule, initial })?.message;
  return from === undefined ? undefined : nextStateIssue(expected, before, { ...rule, transitions })?.message;
};

interface Expected {
  output: string;
  value: unknown;
}

const inputOf = (when: UncheckedWhenStep): { operation: string; value: unknown } | undefined => {
  switch (when.kind) {
    case "run":
      return { operation: when.operation, value: readYaml(when.input!).value };
    case "check":
      return undefined;
  }
};

const expectedOf = (then: UncheckedThenStep): Expected | undefined => {
  switch (then.kind) {
    case "output":
      return { output: then.output, value: readYaml(then.expected!).value };
    default:
      return undefined;
  }
};

export const unlistedTransitions = ({ operations, used }: DomainFacts, { when, then }: UncheckedScenario): Pick<FeatureProblem, "rule" | "message">[] => {
  const input = inputOf(when);
  const expected = expectedOf(then);
  const given = [...operations, ...used].filter(({ urn }) => urn === input?.operation);
  return given.flatMap((operation) =>
    (operation.states ?? [])
      .filter(({ output }) => output === expected?.output)
      .flatMap((fact) => unlistedIn(operation, fact, input?.value, expected?.value) ?? [])
      .map((message) => ({ rule: listedTransitionRule.urn, message })),
  );
};
