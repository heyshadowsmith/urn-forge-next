import { Decimal } from "../contracts/runtime.ts";
import { readYaml, YamlNumber } from "../contracts/yaml.ts";
import { coveredBoundRule, coveredConditionRule, coveredOutputRule, coveredRuleRule, coveredStateRule, coveredTransitionRule, type UncheckedScenario, type UncheckedThenStep } from "../contracts/scenario-checking.generated.ts";
import type { FeatureFile } from "./domains.ts";
import { type BoundFact, type DomainFacts, featureName, featuresFolder, nameOf, type OperationFact, type RuleFact, type StateFact } from "./facts.ts";
import { type FeatureProblem, ruleTold } from "./read.ts";
import { stateBefore, stateIn } from "./states.ts";
import { EXPECTED, refusedScenario, runScenario, type Told, transitionScenario } from "./told.ts";

export type Gap = Omit<FeatureProblem, "line"> & { place: string };

export interface OperationGap {
  operation: string;
  gap: Gap;
}

interface Shown {
  operation?: string;
  input?: string;
  output?: string;
  answer?: unknown;
  refusing?: string;
}

const ended = (then: UncheckedThenStep): Shown => {
  switch (then.kind) {
    case "output":
      return { output: then.output, answer: readYaml(then.expected!).value };
    case "no-value-output":
      return { output: then.output };
    case "input-refused":
    case "value-refused":
      return { refusing: then.rule };
    case "fails":
      return {};
  }
};

const shownBy = ({ when, then }: UncheckedScenario): Shown => {
  switch (when.kind) {
    case "run":
      return { operation: when.operation, input: when.input!, ...ended(then) };
    case "check":
      return ended(then);
  }
};

const gapOf = (place: string, rule: Parameters<typeof ruleTold>[0], told: Told): Gap => ({ place, ...ruleTold(rule), ...told });

const conditionGaps = (contract: string, operation: OperationFact, answers: unknown[]): Gap[] => {
  const name = nameOf(operation.urn);
  const missing = [true, false].filter((answer) => !answers.includes(answer)).map((answer) => `${answer}`);
  if (missing.length === 0) return [];
  return [
    gapOf(`${contract}#/operations/${name}`, coveredConditionRule, {
      message: `Must have a filled scenario that expects ${missing.join(" and one that expects ")}`,
      fix: `Add the scenario to ${featuresFolder(contract)}/${name}.feature, with an input in place of each <...>`,
      example: missing.map((answer) => runScenario(`${name} gives ${answer}`, operation, operation.outputs[0]!.name, answer)).join("\n\n"),
    }),
  ];
};

const outputGaps = (contract: string, operation: OperationFact, outputs: readonly (string | undefined)[]): Gap[] => {
  const name = nameOf(operation.urn);
  return operation.outputs.flatMap((output, index) =>
    outputs.includes(output.name) || (operation.states ?? []).some((fact) => fact.output === output.name && fact.transitions.length > 0)
      ? []
      : [
          gapOf(`${contract}#/operations/${name}/outputs/${index}`, coveredOutputRule, {
            message: `Must have a filled scenario that expects the output ${output.name}`,
            fix: `Add the scenario to ${featuresFolder(contract)}/${name}.feature, with a value in place of each <...>`,
            example: runScenario(`${name} gives ${output.name}`, operation, output.name, output.valued ? EXPECTED : undefined),
          }),
        ],
  );
};

const givenBy = (facts: readonly StateFact[], shown: readonly Shown[]): (string | undefined)[] => shown.flatMap(({ output, answer }) => facts.filter((fact) => fact.output === output).map((fact) => stateIn(fact, answer)));

const stateGap = (place: string, { lifecycle, property }: StateFact, listed: readonly string[], given: readonly (string | undefined)[]): Gap[] => {
  const missing = [...new Set(listed)].filter((state) => !given.includes(state));
  if (missing.length === 0) return [];
  return [gapOf(place, coveredStateRule, { message: `Must have a filled scenario that gives the ${property} ${missing.join(", and one that gives ")}, which the lifecycle ${nameOf(lifecycle)} lists here` })];
};

const initialGaps = ({ contract, operations }: DomainFacts, endsOf: (operation: string) => Shown[]): OperationGap[] => {
  const starts = operations.flatMap(({ urn, states = [] }) => states.filter(({ initial, elsewhere }) => initial !== undefined && elsewhere !== true).map((fact) => ({ urn, fact, given: givenBy([fact], endsOf(urn)) })));
  return [...new Set(starts.map(({ fact }) => fact.lifecycle))].flatMap((lifecycle) => {
    const own = starts.filter(({ fact }) => fact.lifecycle === lifecycle);
    if (own.some(({ given }) => given.length === 0)) return [];
    const { urn, fact } = own[0]!;
    return stateGap(`${contract}#/lifecycles/${nameOf(lifecycle)}/initial`, fact, fact.initial!, own.flatMap(({ given }) => given)).map((gap) => ({ operation: urn, gap }));
  });
};

const transitionGaps = (contract: string, operation: OperationFact, shown: Shown[]): Gap[] => {
  const name = nameOf(operation.urn);
  const facts = operation.states ?? [];
  return [...new Set(facts.map(({ lifecycle }) => lifecycle))].flatMap((lifecycle) => {
    const own = facts.filter((fact) => fact.lifecycle === lifecycle);
    const fact = own[0]!;
    const covered = shown.flatMap(({ input, output }) => own.filter((each) => each.output === output).map((each) => stateBefore(each, input!)));
    const missing = fact.transitions.flatMap(({ from }) => from).filter((state) => !covered.includes(state));
    if (missing.length === 0) return stateGap(`${contract}#/operations/${name}`, fact, fact.transitions.flatMap(({ to }) => to), givenBy(own, shown));
    return [
      gapOf(`${contract}#/operations/${name}`, coveredTransitionRule, {
        message: `Must have a filled scenario that leads from the ${fact.property} ${missing.join(", and one from ")}`,
        fix: `Add the scenario to ${featuresFolder(contract)}/${name}.feature, with a value in place of each <...>`,
        example: missing.map((state) => transitionScenario(operation, fact, state)).join("\n\n"),
      }),
    ];
  });
};

const valuesAt = (value: unknown, [key, ...rest]: readonly string[]): unknown[] => {
  if (key === undefined) return [value];
  return Object.entries(value ?? {}).filter(([name]) => key === "*" || name === key).flatMap(([, each]) => valuesAt(each, rest));
};

const isBound = (value: unknown, bound: string): boolean => value instanceof YamlNumber && Decimal.read(value.source)?.equals(Decimal.of(bound)) === true;

const boundGaps = (contract: string, { definition, rule, bound, places }: BoundFact, endsOf: (operation: string) => Shown[]): OperationGap[] => {
  const shown = places.flatMap(({ operation, path }) => endsOf(operation).filter(({ output }) => output !== undefined).map(({ input }) => valuesAt(readYaml(input!).value, path)));
  if (shown.length === 0 || shown.flat().some((value) => isBound(value, bound))) return [];
  const name = nameOf(definition);
  return [{ operation: places[0]!.operation, gap: gapOf(`${contract}#/definitions/${name}`, coveredBoundRule, { message: `Must have a filled scenario whose input has the ${name} ${bound}, the ${nameOf(rule) === "at-most-bound" ? "most" : "least"} that the contract allows` }) }];
};

const ruleGap = (contract: string, { urn, definition }: RuleFact): Gap => {
  const name = nameOf(urn);
  return gapOf(`${contract}#/rules/${name}`, coveredRuleRule, definition === undefined ? {} : { fix: `Add the scenario to a feature file in ${featuresFolder(contract)}, with a value that the rule refuses`, example: refusedScenario(`${name} refuses a value`, definition, urn) });
};

export const operationGaps = (facts: DomainFacts, features: readonly FeatureFile[]): OperationGap[] => {
  const { contract, operations, rules, conditions, checks, bounds = [] } = facts;
  const shown = features.flatMap(({ read }) => read.feature?.scenarios ?? []).map(shownBy);
  const endsOf = (operation: string): Shown[] => shown.filter((each) => each.operation === operation);
  const answers = (operation: string): unknown[] => endsOf(operation).map(({ answer }) => answer);
  const found = operations.flatMap((operation): OperationGap[] => {
    const { urn } = operation;
    if (conditions.includes(urn)) return conditionGaps(contract, operation, answers(urn)).map((gap) => ({ operation: urn, gap }));
    if (checks.includes(urn)) return [];
    const outputs = endsOf(urn).map(({ output }) => output);
    return [...outputGaps(contract, operation, outputs), ...transitionGaps(contract, operation, endsOf(urn))].map((gap) => ({ operation: urn, gap }));
  });
  const refusing = shown.map((each) => each.refusing);
  const uncovered = rules.filter(({ urn, check }) => check !== "none" && !refusing.includes(urn) && !answers(check).includes(false));
  return [...found, ...initialGaps(facts, endsOf), ...bounds.flatMap((bound) => boundGaps(contract, bound, endsOf)), ...uncovered.map((rule) => ({ operation: rule.check, gap: ruleGap(contract, rule) }))];
};

export const coverageGaps = (facts: DomainFacts, features: readonly FeatureFile[]): Gap[] => {
  const broken = features.filter(({ read }) => read.problems.length > 0).map(({ path }) => featureName(path));
  return operationGaps(facts, features).flatMap(({ operation, gap }) => (broken.includes(nameOf(operation)) ? [] : [gap]));
};
