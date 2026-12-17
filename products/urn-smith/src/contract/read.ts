import { LANGUAGE, type Problem } from "./check.ts";
import { Decimal } from "../emit/domain/runtime.ts";
import { readYaml as readTree, YamlNumber } from "../emit/domain/yaml.ts";

const PLAIN = /^-?(0|[1-9][0-9]*)(\.[0-9]*[1-9])?$/u;
const MOST_DIGITS = 100000;

const readDecimal = (source: string): Decimal | undefined => (source === "-0" || !PLAIN.test(source) || source.replace(/[^0-9]/gu, "").length > MOST_DIGITS ? undefined : Decimal.of(source));

const decimals = (value: unknown, path: string, problems: Problem[]): unknown => {
  if (value instanceof YamlNumber) {
    const decimal = readDecimal(value.source);
    if (decimal === undefined) problems.push({ path, rule: `${LANGUAGE}:rule:plain-decimal`, message: "Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits" });
    return decimal;
  }
  if (Array.isArray(value)) return value.map((item, index) => decimals(item, `${path}/${String(index)}`, problems));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decimals(item, `${path}/${key}`, problems)]));
  return value;
};

export const readYaml = (text: string): { value: unknown; problems: Problem[] } => {
  const tree = readTree(text);
  const problems: Problem[] = tree.flows.map((path) => ({ path, rule: `${LANGUAGE}:rule:block-style`, message: "Must be written in block style, one entry on each line, and none when empty" }));
  const value = decimals(tree.value, "", problems);
  return { value: problems.length === 0 ? value : undefined, problems };
};
