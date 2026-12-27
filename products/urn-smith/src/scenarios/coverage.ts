import { readYaml } from "../contracts/yaml.ts";
import { coveredConditionRule, coveredOutputRule, coveredRuleRule, type UncheckedScenario, type UncheckedThenStep } from "../contracts/scenario-checking.generated.ts";
import type { FeatureFile } from "./domains.ts";
import { type DomainFacts, featureName, featuresFolder, nameOf, type OperationFact, type RuleFact } from "./facts.ts";
import { type FeatureProblem, ruleTold } from "./read.ts";
import { EXPECTED, refusedScenario, runScenario, type Told } from "./told.ts";

export type Gap = Omit<FeatureProblem, "line"> & { place: string };

export interface OperationGap {
  operation: string;
  gap: Gap;
}

interface Shown {
  operation?: string;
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
      return { operation: when.operation, ...ended(then) };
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
    outputs.includes(output.name)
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

const ruleGap = (contract: string, { urn, definition }: RuleFact): Gap => {
  const name = nameOf(urn);
  return gapOf(`${contract}#/rules/${name}`, coveredRuleRule, definition === undefined ? {} : { fix: `Add the scenario to a feature file in ${featuresFolder(contract)}, with a value that the rule refuses`, example: refusedScenario(`${name} refuses a value`, definition, urn) });
};

export const operationGaps = ({ contract, operations, rules, conditions, checks }: DomainFacts, features: readonly FeatureFile[]): OperationGap[] => {
  const shown = features.flatMap(({ read }) => read.feature?.scenarios ?? []).map(shownBy);
  const endsOf = (operation: string): Shown[] => shown.filter((each) => each.operation === operation);
  const answers = (operation: string): unknown[] => endsOf(operation).map(({ answer }) => answer);
  const found = operations.flatMap((operation): OperationGap[] => {
    const { urn } = operation;
    if (conditions.includes(urn)) return conditionGaps(contract, operation, answers(urn)).map((gap) => ({ operation: urn, gap }));
    if (checks.includes(urn)) return [];
    const outputs = endsOf(urn).map(({ output }) => output);
    return outputGaps(contract, operation, outputs).map((gap) => ({ operation: urn, gap }));
  });
  const refusing = shown.map((each) => each.refusing);
  const uncovered = rules.filter(({ urn, check }) => check !== "none" && !refusing.includes(urn) && !answers(check).includes(false));
  return [...found, ...uncovered.map((rule) => ({ operation: rule.check, gap: ruleGap(contract, rule) }))];
};

export const coverageGaps = (facts: DomainFacts, features: readonly FeatureFile[]): Gap[] => {
  const broken = features.filter(({ read }) => read.problems.length > 0).map(({ path }) => featureName(path));
  return operationGaps(facts, features).flatMap(({ operation, gap }) => (broken.includes(nameOf(operation)) ? [] : [gap]));
};
