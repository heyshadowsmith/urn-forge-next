import { valueOf } from "../contracts/runtime.ts";
import type { Resolve } from "./bodies.ts";
import { CONTRACT_CHECKING_URN, isRecord, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import { CORE, createTypes, entries, type FindPart, type InferredType, keys, kindsOf } from "./types.ts";

const WORDS = ["always", "otherwise"];
const BODY_FORMS = ["apply", "has", "if", "make", "variant"].map((name) => `${CORE}:operation:${name}`);

const definitionIn = (type: unknown): unknown => (isRecord(type) ? keys(type).at(0) : type);

const outputsOf = (operation: unknown): unknown[] => {
  const outputs = valueOf(operation, "outputs");
  return Array.isArray(outputs) ? outputs : [];
};

export const checkConditions = (operations: Record<string, unknown>, find: FindPart, resolve: Resolve): ProblemWithoutSeverity[] => {
  const { reset, variable, typeOf, unify } = createTypes(find);

  const fits = (operation: unknown, condition: unknown): boolean => {
    reset();
    const outputs = outputsOf(condition);
    const [[, output] = ["", undefined]] = entries(outputs.at(0));
    const value = valueOf(output, "value");
    if (outputs.length !== 1 || value === NONE) return false;
    const [input, given] = [valueOf(operation, "input"), valueOf(condition, "input")];
    if (definitionIn(input) !== definitionIn(given)) return false;
    const own = Object.fromEntries(entries(valueOf(operation, "type-parameters")).map(([name, kinds]): [string, InferredType] => [name, { k: "param", name, kinds: kindsOf(kinds) }]));
    const open = Object.fromEntries(entries(valueOf(condition, "type-parameters")).map(([name, kinds]) => [name, variable(kindsOf(kinds))]));
    return unify({ k: "prim", name: "boolean" }, typeOf(value, open)) && unify(typeOf(given, open), typeOf(input, own));
  };

  return entries(operations).flatMap(([name, operation]) =>
    outputsOf(operation).flatMap((output, index) =>
      entries(output).flatMap(([outputName, fields]) => {
        const when = valueOf(fields, "when");
        if (typeof when !== "string" || WORDS.includes(when)) return [];
        const path = `/operations/${name}/outputs/${String(index)}/${outputName}/when`;
        const { problems, part } = resolve(when, "operation", path);
        if (part === undefined || (!BODY_FORMS.includes(when) && fits(operation, part))) return problems;
        return [...problems, { path, rule: `${CONTRACT_CHECKING_URN}:rule:condition-fits-operation`, message: "Must name an operation that takes the same input and gives one boolean" }];
      }),
    ),
  );
};
