import type * as Runtime from "../contracts/runtime.ts";
import type { OperationModel, TypeModel } from "../model/model.ts";
import { chainOf, definitionOf, filled, type Models } from "../model/find.ts";
import { REQUIRED } from "../model/parts.ts";
import { differenceAt, gaveLines, shown } from "./difference.ts";
import type { Told } from "./told.ts";

export type Answer = { value: unknown } | { error: unknown };

export interface Difference {
  told: Told;
  details: string[];
}

interface Finished {
  rt: typeof Runtime;
  models: Models;
  enter: (value: unknown) => unknown;
  accepts: (input: unknown) => boolean;
}

type Issues = readonly Pick<Runtime.RuleIssue, "rule" | "path">[];

const TRANSITION = "urn:urn-smith:scenario-checking:rule:listed-transition";
const ANSWERS = "Must give the same answer in the finished app, which gives your code the input as it is, with no copy and with undefined for a missing value";
const KEEPS = "Must not change its input, because the finished app gives the input itself and not a copy";

const within = (type: TypeModel, holder: TypeModel): TypeModel => filled(type, "ref" in holder ? holder.arguments : {});

const narrowedOf = (models: Models, type: TypeModel): TypeModel[] => {
  const narrows = definitionOf(models, type)?.narrows;
  return narrows === undefined ? [type] : [type, ...narrowedOf(models, within(narrows, type))];
};

const hasRule = (models: Models, type: TypeModel, rule: string): boolean => chainOf(models, type).some(({ rules }) => rules.some((use) => use.rule === rule));

const KEPT_KINDS = ["object", "map", "union"];

const keepsRule = (models: Models, type: TypeModel, rule: string): boolean => chainOf(models, type).some(({ kind }) => KEPT_KINDS.includes(kind)) && hasRule(models, type, rule);

const refusedAt = (models: Models, type: TypeModel, { rule, path }: Issues[number], whole = true): boolean => {
  if (rule === REQUIRED && path.length === 1) return whole && keepsRule(models, type, rule);
  if (path.length === 0 && rule !== REQUIRED && keepsRule(models, type, rule)) return true;
  const [first, ...rest] = path;
  return narrowedOf(models, type).some((each) => {
    const { properties = {}, items, keys, values, variants = {} } = definitionOf(models, each) ?? {};
    const below = (next: TypeModel | undefined, left: Issues[number]["path"]): boolean => next !== undefined && refusedAt(models, within(next, each), { rule, path: left }, false);
    const breaks = (next: TypeModel | undefined): boolean => next !== undefined && rest.length === 0 && hasRule(models, within(next, each), rule);
    if (Object.values(variants).some((variant) => below(variant.type, path))) return true;
    return first !== undefined && ((breaks(keys) && !breaks(values)) || below(properties[String(first)]?.type ?? items ?? values, rest));
  });
};

export const refusedByOwnRules = ({ models }: Pick<Finished, "models">, type: TypeModel, issues: Issues): boolean => issues.length > 0 && issues.every((issue) => refusedAt(models, type, issue));

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const copied = ({ rt }: Pick<Finished, "rt">, value: unknown): unknown => {
  if (!isRecord(value) || value instanceof rt.Decimal) return value;
  if (Array.isArray(value)) return value.map((item) => copied({ rt }, item));
  return Object.fromEntries(Object.entries(value).flatMap(([key, item]) => (item === undefined ? [] : [[key, copied({ rt }, item)]])));
};

const withUndefined = (finished: Finished, type: TypeModel | undefined, value: unknown): unknown => {
  const definition = definitionOf(finished.models, type);
  if (definition === undefined || !isRecord(value) || value instanceof finished.rt.Decimal) return value;
  const { narrows, properties, items, values, variants, tag } = definition;
  if (narrows !== undefined) return withUndefined(finished, narrows, value);
  if (Array.isArray(value)) return value.map((item) => withUndefined(finished, items, item));
  if (variants !== undefined && tag !== undefined) return withUndefined(finished, variants[String(value[tag])]?.type, value);
  const typeOf = (key: string): TypeModel | undefined => (properties === undefined ? values : properties[key]?.type);
  const held = Object.entries(value).map(([key, item]): [string, unknown] => [key, withUndefined(finished, typeOf(key), item)]);
  const missing = Object.keys(properties ?? {}).filter((key) => !Object.hasOwn(value, key));
  return Object.fromEntries([...held, ...missing.map((key): [string, unknown] => [key, undefined])]);
};

const answerOf = (call: () => unknown): Answer => {
  try {
    return { value: call() };
  } catch (error) {
    return { error };
  }
};

const messageOf = (error: unknown): string => String((error as { message?: unknown } | null | undefined)?.message ?? error);

const refusalsOf = ({ rt }: Finished, error: unknown): readonly Runtime.RuleIssue[] => (error instanceof rt.Failure ? error.issues : []);

const refusesInput = (finished: Finished, { rules }: OperationModel, error: unknown): boolean =>
  error instanceof finished.rt.Failure && error.issues.every(({ rule }) => rule === TRANSITION || rules.some((use) => use.rule === rule));

const shownAnswer = (finished: Finished, answer: Answer): string => {
  if ("value" in answer) return shown(copied(finished, answer.value));
  const [refusal] = refusalsOf(finished, answer.error);
  return refusal === undefined ? `the failure ${JSON.stringify(messageOf(answer.error))}` : `a refusal by ${refusal.rule}`;
};

const sameRefusal = (finished: Finished, expected: unknown, gave: unknown): boolean => {
  const rules = refusalsOf(finished, expected).map(({ rule }) => rule);
  const [first] = refusalsOf(finished, gave);
  return first === undefined ? rules.length === 0 && messageOf(expected) === messageOf(gave) : rules.includes(first.rule);
};

const answerLines = (finished: Finished, expected: Answer, gave: Answer): string[] => {
  if ("error" in expected && "error" in gave && sameRefusal(finished, expected.error, gave.error)) return [];
  if (!("value" in expected && "value" in gave)) return [`  gave: ${shownAnswer(finished, gave)}`, `  expected: ${shownAnswer(finished, expected)}`];
  const [wanted, found] = [copied(finished, expected.value), copied(finished, gave.value)];
  const difference = differenceAt(found, wanted);
  return difference === undefined ? [] : gaveLines(found, wanted, difference);
};

export const finishedDifference = (finished: Finished, operation: OperationModel, input: TypeModel, call: (input: unknown) => unknown, given: unknown, expected: Answer): Difference | undefined => {
  if ("error" in expected && !refusesInput(finished, operation, expected.error) && (finished.accepts(given) || !refusedByOwnRules(finished, input, refusalsOf(finished, expected.error)))) return undefined;
  const { rt, enter } = finished;
  const plain = copied(finished, given);
  const filled = withUndefined(finished, input, plain);
  for (const passed of differenceAt(plain, filled) === undefined ? [plain] : [plain, filled]) {
    const entered = enter(passed);
    rt.setFullChecks(false);
    let gave: Answer;
    try {
      gave = answerOf(() => call(entered));
    } finally {
      rt.setFullChecks(true);
    }
    const inputLine = `  input: ${shown(passed)}`;
    const lines = answerLines(finished, expected, gave);
    if (lines.length > 0) return { told: { message: ANSWERS }, details: [inputLine, ...lines] };
    if (differenceAt(entered, passed) !== undefined) return { told: { message: KEEPS }, details: [inputLine, `  changed to: ${shown(entered)}`] };
  }
  return undefined;
};
