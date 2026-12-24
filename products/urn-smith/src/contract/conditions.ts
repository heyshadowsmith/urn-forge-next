import { valueOf } from "../contracts/runtime.ts";
import { CONTRACT_CHECKING_URN, isRecord, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, keys, matches, scopeOf } from "./types.ts";

const WORDS = ["always", "otherwise"];

type Resolve = (urn: string, sort: string, path: string) => { problems: ProblemWithoutSeverity[]; part?: unknown };

const definitionIn = (type: unknown): unknown => (isRecord(type) ? keys(type).at(0) : type);

const outputsOf = (operation: unknown): unknown[] => {
  const outputs = valueOf(operation, "outputs");
  return Array.isArray(outputs) ? outputs : [];
};

const outputTypes = (operation: unknown): unknown[] => outputsOf(operation).flatMap((output) => entries(output).map(([, fields]) => valueOf(fields, "value")));

const chosen = (names: string[], given: string, none: string, best?: string): Pick<ProblemWithoutSeverity, "allowed" | "fix"> => {
  const [only, ...others] = names.includes(String(best)) ? [best] : names;
  if (only === undefined) return { fix: none };
  return others.length === 0 ? { fix: `Write ${only} in place of ${given}` } : { allowed: names.join(", "), fix: "Write one of the allowed operations" };
};

export const checkRuleAnswers = (own: string, operations: unknown, rules: unknown, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf } = createTypes(find);
  const answers = (check: unknown): boolean => {
    const [value, ...others] = outputTypes(check);
    return others.length === 0 && typeOf(value, scopeOf(check, "variable")).kind === "boolean";
  };
  const fitting = entries(operations).flatMap(([name, operation]) => (answers(operation) && valueOf(typeOf(valueOf(operation, "input"), new Map()), "kind") === "object" ? [`${own}:operation:${name}`] : []));
  return entries(rules).flatMap(([name, rule]) => {
    const urn = String(valueOf(rule, "check"));
    const check = urn.includes(":operation:") ? find(urn) : undefined;
    if (check === undefined || answers(check)) return [];
    return [{ path: `/rules/${name}/check`, rule: `${CONTRACT_CHECKING_URN}:rule:rule-check-gives-boolean`, message: "Must name an operation whose only output is a boolean", ...chosen(fitting, urn, "Declare an operation whose only output is a boolean, and write its URN here", `${own}:operation:${name}-check`) }];
  });
};

export const checkConditions = (own: string, operations: unknown, find: FindPart, resolve: Resolve): ProblemWithoutSeverity[] => {
  const { typeOf } = createTypes(find);

  const fits = (operation: unknown, condition: unknown): boolean => {
    const [value, ...others] = outputTypes(condition);
    const [input, given] = [valueOf(operation, "input"), valueOf(condition, "input")];
    if (others.length > 0 || definitionIn(input) !== definitionIn(given)) return false;
    const open = scopeOf(condition, "variable");
    return typeOf(value, open).kind === "boolean" && matches(typeOf(given, open), typeOf(input, scopeOf(operation, "parameter")), new Map());
  };

  return entries(operations).flatMap(([name, operation]) =>
    outputsOf(operation).flatMap((output, index) =>
      entries(output).flatMap(([outputName, fields]) => {
        const when = String(valueOf(fields, "when"));
        if (WORDS.includes(when)) return [];
        const path = `/operations/${name}/outputs/${String(index)}/${outputName}/when`;
        const { problems, part } = resolve(when, "operation", path);
        if (part === undefined || fits(operation, part)) return problems;
        return [...problems, { path, rule: `${CONTRACT_CHECKING_URN}:rule:condition-fits-operation`, message: "Must name an operation that takes the same input and gives one boolean", ...chosen(entries(operations).flatMap(([other, condition]) => (fits(operation, condition) ? [`${own}:operation:${other}`] : [])), when, `Declare an operation with the input of ${name} whose only output is a boolean, and write its URN here`) }];
      }),
    ),
  );
};
