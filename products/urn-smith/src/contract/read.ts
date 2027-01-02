import { CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { Decimal } from "../contracts/runtime.ts";
import { readYaml as readTree, type YamlFault, YamlNumber } from "../contracts/yaml.ts";
import { FITS_TYPE } from "../model/parts.ts";

const PLAIN = /^-?(0|[1-9][0-9]*)(\.[0-9]*[1-9])?$/u;
const MOST_DIGITS = 100000;
const MOST_SHOWN = 15;

const readDecimal = (source: string): Decimal | undefined => (source === "-0" || !PLAIN.test(source) || source.replace(/[^0-9]/gu, "").length > MOST_DIGITS ? undefined : Decimal.of(source));

const notPlain = (path: string, source: string): ProblemWithoutSeverity => {
  const plain = String(Number(source));
  const told = { path, rule: `${CONTRACT_CHECKING_URN}:rule:plain-decimal`, message: "Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits" };
  return source.length > MOST_SHOWN || !PLAIN.test(plain) ? told : { ...told, found: source };
};

const isVersion = (path: string): boolean => path === "/contract/version" || /^\/uses\/[^/]+$/u.test(path);

const decimals = (value: unknown, path: string, problems: ProblemWithoutSeverity[]): unknown => {
  if (value instanceof YamlNumber && isVersion(path)) return value.source;
  if (value instanceof YamlNumber) {
    const decimal = readDecimal(value.source);
    if (decimal === undefined) problems.push(notPlain(path, value.source));
    return decimal;
  }
  if (Array.isArray(value)) return value.map((item, index) => decimals(item, `${path}/${String(index)}`, problems));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decimals(item, `${path}/${key}`, problems)]));
  return value;
};

const QUOTED_CODES = ["BLOCK_AS_IMPLICIT_KEY", "UNKNOWN_ALIAS", "BAD_ALIAS", "BAD_SCALAR_START", "UNEXPECTED_TOKEN"];

type FaultTold = Pick<ProblemWithoutSeverity, "message"> & { found: string; line?: number };

const faultTold = ({ code, message }: YamlFault, line: string, above: string[]): FaultTold => {
  const found = line.trim();
  if (code === "TAB_AS_INDENT") return { message: "Must be indented with spaces, and not with a tab", found };
  if (code === "DUPLICATE_KEY") return { message: "Must not have the same name two times in one map", found };
  if (code === "MULTIPLE_DOCS") return { message: "Must be the only contract of the file", found };
  if (code === "TOO_MANY_ALIASES") return { message: "Must not repeat aliases of aliases, because the value grows too large to read", found };
  if (code === "BAD_DQ_ESCAPE") return { message: "Must write each backslash two times in a text with double quotes", found };
  if (QUOTED_CODES.includes(code)) return { message: "Must have quotes around the text, because YAML gives a sign in it another meaning", found };
  const start = [...above, line].findIndex((each) => /^\s*(?:- )?(?:[^:]+: )?(?:(["'])(?!.*\1\s*$)|[[{](?!.*[\]}]\s*$))/u.test(each));
  const opened = String([...above, line][start]).trim();
  if (message.startsWith("Missing closing")) return { message: "Must have a quote at the end of a text that starts with a quote", found: opened, line: start + 1 };
  if (message.startsWith("Flow ")) return { message: "Must have quotes around a text that starts with a bracket", found: opened, line: start + 1 };
  if (code === "BAD_INDENT") return { message: "Must start at the same column as the other entries of its map or list", found };
  return { message: "Must be a key, a colon, a space and a value", found };
};

const faultProblem = (fault: YamlFault, text: string): ProblemWithoutSeverity & { line: number } => {
  const all = text.split("\n");
  return { path: "", rule: `${CONTRACT_CHECKING_URN}:rule:valid-yaml`, line: fault.line, ...faultTold(fault, String(all[fault.line - 1]), all.slice(0, fault.line - 1)) };
};

export interface ContractYaml {
  value: unknown;
  problems: (ProblemWithoutSeverity & { line?: number })[];
  readable: boolean;
  lineOf: (path: readonly string[]) => number | undefined;
}

export const readYaml = (text: string): ContractYaml => {
  const tree = readTree(text);
  const [fault] = tree.faults;
  if (fault !== undefined) return { value: undefined, problems: [faultProblem(fault, text)], readable: false, lineOf: tree.lineOf };
  const problems: ProblemWithoutSeverity[] = [
    ...tree.flows.map((path) => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:block-style`, message: "Must be written in block style, one entry on each line, and none when empty" })),
    ...tree.keys.map((path) => ({ path, rule: FITS_TYPE, message: "Must be a string" })),
  ];
  const styled = tree.flows.length;
  return { value: decimals(tree.value, "", problems), problems, readable: problems.length === styled, lineOf: tree.lineOf };
};
