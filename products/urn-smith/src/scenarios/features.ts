import type { Decimal } from "../contracts/runtime.ts";
import { plainNumberRule, type UncheckedScenario } from "../contracts/scenario-checking.generated.ts";
import { readYaml } from "../contracts/yaml.ts";
import { coverageGaps, type Gap } from "./coverage.ts";
import type { FeatureFile, FeatureText } from "./domains.ts";
import type { DomainFacts } from "./facts.ts";
import { notPlainIn } from "./numbers.ts";
import { readFeature, ruleTold } from "./read.ts";

const docStrings = ({ when, then }: UncheckedScenario): { line: Decimal; text: string }[] => [
  { line: when.line, text: (when.kind === "run" ? when.input : when.value)! },
  { line: then.line, text: then.kind === "output" ? then.expected! : "" },
];

const numberProblems = ({ path, read }: FeatureFile): Gap[] =>
  (read.feature?.scenarios ?? []).flatMap(docStrings).flatMap(({ line, text }) => {
    const { faults, numbers } = readYaml(text);
    const found = faults.length > 0 ? undefined : notPlainIn(numbers);
    return found === undefined ? [] : [{ place: `${path}:${line.toString()}`, ...ruleTold(plainNumberRule), found }];
  });

export const problemsOfFeatures = (facts: DomainFacts, texts: readonly FeatureText[]): Gap[] => {
  const files = texts.map(({ path, text }): FeatureFile => ({ path, read: readFeature(text, facts) }));
  return [
    ...files.flatMap(({ path, read }) => read.problems.map(({ line, ...found }) => ({ place: `${path}:${line}`, ...found }))),
    ...files.flatMap(numberProblems),
    ...coverageGaps(facts, files),
  ];
};
