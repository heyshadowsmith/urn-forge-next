import { CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { Decimal } from "../contracts/runtime.ts";
import { readYaml as readTree, YamlNumber } from "../contracts/yaml.ts";

const PLAIN = /^-?(0|[1-9][0-9]*)(\.[0-9]*[1-9])?$/u;
const MOST_DIGITS = 100000;

const readDecimal = (source: string): Decimal | undefined => (source === "-0" || !PLAIN.test(source) || source.replace(/[^0-9]/gu, "").length > MOST_DIGITS ? undefined : Decimal.of(source));

const decimals = (value: unknown, path: string, problems: ProblemWithoutSeverity[]): unknown => {
  if (value instanceof YamlNumber) {
    const decimal = readDecimal(value.source);
    if (decimal === undefined) problems.push({ path, rule: `${CONTRACT_CHECKING_URN}:rule:plain-decimal`, message: "Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits" });
    return decimal;
  }
  if (Array.isArray(value)) return value.map((item, index) => decimals(item, `${path}/${String(index)}`, problems));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decimals(item, `${path}/${key}`, problems)]));
  return value;
};

export const readYaml = (text: string): { value: unknown; problems: ProblemWithoutSeverity[] } => {
  const tree = readTree(text);
  const problems: ProblemWithoutSeverity[] = [
    ...tree.flows.map((path) => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:block-style`, message: "Must be written in block style, one entry on each line, and none when empty" })),
    ...tree.keys.map((path) => ({ path, rule: "urn:urn-smith:core:rule:value-fits-type", message: "Must be a string", fix: "Use a string" })),
  ];
  return { value: decimals(tree.value, "", problems), problems };
};
