import { firstStateIssue, nextStateIssue, valueOf } from "../contracts/runtime.ts";
import { listedTransitionRule, type UncheckedScenario } from "../contracts/scenario-checking.generated.ts";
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

export const unlistedTransitions = ({ operations, used }: DomainFacts, { when, then }: UncheckedScenario): Pick<FeatureProblem, "rule" | "message">[] => {
  if (when.kind !== "run" || then.kind !== "output") return [];
  const input = readYaml(when.input!).value;
  const expected = readYaml(then.expected!).value;
  const given = [...operations, ...used].filter(({ urn }) => urn === when.operation);
  return given.flatMap((operation) =>
    (operation.states ?? [])
      .filter(({ output }) => output === then.output)
      .flatMap((fact) => unlistedIn(operation, fact, input, expected) ?? [])
      .map((message) => ({ rule: listedTransitionRule.urn, message })),
  );
};
