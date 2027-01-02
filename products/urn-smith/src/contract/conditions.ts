import { nearestTold } from "./closest.ts";
import { valueOf } from "../contracts/runtime.ts";
import { problem, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, headOf, matches, outputsOf, type Resolve, scopeOf } from "./types.ts";

const WORDS = ["always", "otherwise"];

const outputTypes = (operation: unknown): unknown[] => outputsOf(operation).map(({ fields }) => valueOf(fields, "value"));

export const chosen = (names: string[], best?: string): Pick<ProblemWithoutSeverity, "allowed" | "nearest"> => {
  const [only, ...others] = names.includes(String(best)) ? [best] : names;
  return others.length === 0 ? nearestTold(only) : { allowed: names.join(", ") };
};

export const checkRuleAnswers = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf } = createTypes(find);
  const answers = (check: unknown): boolean => {
    const [value, ...others] = outputTypes(check);
    return others.length === 0 && typeOf(value, scopeOf(check, "variable")).kind === "boolean";
  };
  const fitting = entries(valueOf(file, "operations")).flatMap(([name, operation]) => (answers(operation) && typeOf(valueOf(operation, "input"), new Map()).kind === "object" ? [`${own}:operation:${name}`] : []));
  return entries(valueOf(file, "rules")).flatMap(([name, rule]) => {
    const urn = String(valueOf(rule, "check"));
    const check = urn.includes(":operation:") ? find(urn) : undefined;
    if (check === undefined || answers(check)) return [];
    return [problem(`/rules/${name}/check`, "rule-check-gives-boolean", "Must name an operation whose only output is a boolean", chosen(fitting, `${own}:operation:${name}-check`))];
  });
};

export const checkConditions = (own: string, file: Record<string, unknown>, find: FindPart, resolve: Resolve): ProblemWithoutSeverity[] => {
  const operations = valueOf(file, "operations");
  const { typeOf } = createTypes(find);

  const fits = (operation: unknown, condition: unknown): boolean => {
    const [value, ...others] = outputTypes(condition);
    const [input, given] = [valueOf(operation, "input"), valueOf(condition, "input")];
    if (others.length > 0 || headOf(input) !== headOf(given)) return false;
    const open = scopeOf(condition, "variable");
    return typeOf(value, open).kind === "boolean" && matches(typeOf(given, open), typeOf(input, scopeOf(operation, "parameter")), new Map());
  };

  return entries(operations).flatMap(([name, operation]) =>
    outputsOf(operation).flatMap(({ fields, path: output }) => {
      const when = String(valueOf(fields, "when"));
      if (WORDS.includes(when)) return [];
      const path = `/operations/${name}/${output}/when`;
      const { problems, part } = resolve(when, "operation", path);
      if (part === undefined || fits(operation, part)) return problems;
      const fitting = entries(operations).flatMap(([other, condition]) => (fits(operation, condition) ? [`${own}:operation:${other}`] : []));
      return [...problems, problem(path, "condition-fits-operation", "Must name an operation that takes the same input and gives one boolean", chosen(fitting))];
    }),
  );
};
