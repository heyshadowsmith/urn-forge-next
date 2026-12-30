import { firstStateIssue, nextStateIssue, valueOf } from "../contracts/runtime.ts";
import { listedTransitionRule, type UncheckedScenario, type UncheckedThenStep, type UncheckedWhenStep } from "../contracts/scenario-checking.generated.ts";
import { readYaml } from "../contracts/yaml.ts";
import { type DomainFacts, nameOf, type OperationFact, type StateFact } from "./facts.ts";
import type { FeatureProblem } from "./read.ts";

export const eitherOf = (names: readonly string[]): string => names.join(" or ");

export const stateIn = ({ property, states }: StateFact, value: unknown): string | undefined => states.find((state) => state === valueOf(value, property));

const subjectIn = ({ holder }: StateFact, input: unknown): unknown => (holder === undefined ? input : valueOf(input, holder));

export const stateBefore = (fact: StateFact, input: string): string | undefined => stateIn(fact, subjectIn(fact, readYaml(input).value));

const otherOutputs = ({ outputs, states = [] }: OperationFact): string[] => outputs.filter(({ name }) => !states.some(({ output }) => output === name)).map(({ name }) => name);

const nextFix = (operation: OperationFact, { property, transitions }: StateFact, from: string, to: string): string => {
  const name = nameOf(operation.urn);
  if (transitions.length === 0) return `Write ${from} as ${property} in the Then step, or add ${name} to transitions in the lifecycle when the contract must allow it`;
  const next = transitions.find((transition) => transition.from.includes(from));
  if (next !== undefined) return `Write ${eitherOf(next.to)} as ${property} in the Then step, or add ${to} to the to list of ${name} when the contract must allow it`;
  const others = otherOutputs(operation);
  const expect = others.length === 0 ? "" : `Expect the output ${eitherOf(others)}, or change`;
  return `${expect === "" ? "Change" : expect} ${property} in the When step to ${eitherOf(transitions.flatMap((transition) => transition.from))}, or add ${from} to a from list of ${name} when the contract must allow it`;
};

const unlistedIn = (operation: OperationFact, fact: StateFact, input: unknown, expected: unknown): Pick<FeatureProblem, "message" | "fix"> | undefined => {
  const { lifecycle, property, transitions, initial } = fact;
  const before = subjectIn(fact, input);
  const from = stateIn(fact, before);
  const to = stateIn(fact, expected);
  const rule = { operation: operation.urn, lifecycle, property, change: "" };
  if (to === undefined) return undefined;
  if (initial !== undefined) {
    const issue = firstStateIssue(expected, { ...rule, initial });
    return issue === undefined ? undefined : { message: issue.message, fix: `Write ${eitherOf(initial)} as ${property} in the Then step, or add ${to} to initial in the lifecycle when the contract must allow it` };
  }
  if (from === undefined) return undefined;
  const issue = nextStateIssue(expected, before, { ...rule, transitions, refuse: [] });
  return issue === undefined ? undefined : { message: issue.message, fix: nextFix(operation, fact, from, to) };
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

export const unlistedTransitions = ({ operations, used }: DomainFacts, { when, then }: UncheckedScenario): Pick<FeatureProblem, "rule" | "message" | "fix">[] => {
  const input = inputOf(when);
  const expected = expectedOf(then);
  const given = [...operations, ...used].filter(({ urn }) => urn === input?.operation);
  return given.flatMap((operation) =>
    (operation.states ?? [])
      .filter(({ output }) => output === expected?.output)
      .flatMap((fact) => unlistedIn(operation, fact, input?.value, expected?.value) ?? [])
      .map((told) => ({ rule: listedTransitionRule.urn, ...told })),
  );
};
