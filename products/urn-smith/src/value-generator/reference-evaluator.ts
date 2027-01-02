import { Failure } from "../contracts/runtime.ts";
import { definitionOf, filled, type Models, ruleAt } from "../model/find.ts";
import { CORE, CORE_RULE, FITS_TYPE, partName, REQUIRED } from "../model/parts.ts";
import type { OperationModel, RuleUseModel, TypeModel, ValueModel } from "../model/model.ts";
import { Dec } from "./decimals.ts";
import { regexOf } from "./second-pattern.ts";
import { hasFormat } from "./second-formats.ts";

export type Evaluated = { ok: true; value: unknown } | { ok: false; rules: string[]; operation?: string };

export type Ask = (operation: string, input: ValueModel) => boolean | undefined;

type Val = Dec | string | boolean | null | undefined | Val[] | { [key: string]: Val };

interface Evaluator {
  models: Models;
  ask: Ask | undefined;
}

const OPERATION = `${CORE}:operation:`;
const DISTINCT = `${CORE_RULE}distinct-items`;
const UNKNOWN_KEY = `${CORE_RULE}known-key`;
const PLAIN = /^-?\d+(?:\.\d+)?$/;

class Refused extends Error {
  readonly rules: string[];
  operation: string | undefined;

  constructor(rules: string[]) {
    super(rules.join(", "));
    this.rules = rules;
  }
}

class NotEvaluable extends Error {}

const refuse = (...rules: string[]): never => {
  throw new Refused(rules);
};

const isRecord = (value: Val): value is { [key: string]: Val } => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Dec);

const own = <T>(record: { [key: string]: T }, key: string): T | undefined => (Object.hasOwn(record, key) ? record[key] : undefined);

const points = (text: string): number[] => [...text].map((character) => character.codePointAt(0) ?? 0);

const same = (left: Val, right: Val): boolean => {
  if (left instanceof Dec || right instanceof Dec) return left instanceof Dec && right instanceof Dec && left.compare(right) === 0;
  if (Array.isArray(left) || Array.isArray(right)) return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((item, index) => same(item, right[index]));
  if (isRecord(left) && isRecord(right)) {
    const keys = (record: { [key: string]: Val }): string[] => Object.keys(record).filter((key) => record[key] !== undefined);
    return keys(left).length === keys(right).length && keys(left).every((key) => same(left[key], right[key]));
  }
  return left === right;
};

const fromValue = (value: ValueModel): Val => {
  if ("decimal" in value) return Dec.parse(value.decimal);
  if ("string" in value) return value.string;
  if ("boolean" in value) return value.boolean;
  if ("list" in value) return value.list.map(fromValue);
  return Object.fromEntries(Object.entries(value.map).map(([key, item]) => [key, fromValue(item)]));
};

const toValue = (value: Val): ValueModel => {
  if (value instanceof Dec) return { decimal: value.toString() };
  if (typeof value === "string") return { string: value };
  if (typeof value === "boolean") return { boolean: value };
  if (Array.isArray(value)) return { list: value.map(toValue) };
  return { map: Object.fromEntries(Object.entries(value ?? {}).flatMap(([key, item]) => (item === undefined ? [] : [[key, toValue(item)]]))) };
};

const wholeOf = (value: Val): number => (value instanceof Dec && value.scale === 0 && value.units >= 0n && value.units <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value.units) : refuse());
const decimalOf = (value: Val): Dec => (value instanceof Dec ? value : refuse());
const textOf = (value: Val): string => (typeof value === "string" ? value : refuse());
const listOf = (value: Val): Val[] => (Array.isArray(value) ? value : refuse());
const sizeOf = (value: Val): number => (isRecord(value) ? Object.values(value).filter((item) => item !== undefined).length : refuse());
const repeatIn = (list: Val[]): number => list.findIndex((item, index) => list.slice(0, index).some((other) => same(item, other)));

const patternOf = (source: string): RegExp => {
  const found = regexOf(source);
  if (found !== undefined) return found;
  const refused = new Refused([]);
  refused.operation = `${OPERATION}matches-pattern-check`;
  throw refused;
};

const checkOf = (name: string, input: Record<string, Val>): boolean => {
  const at = (key: string): Val => input[key];
  switch (name) {
    case "one-of-choices-check":
      return listOf(at("choices")).some((choice) => same(choice, at("value")));
    case "at-least-bound-check":
      return decimalOf(at("value")).compare(decimalOf(at("bound"))) >= 0;
    case "more-than-bound-check":
      return decimalOf(at("bound")).compare(decimalOf(at("value"))) < 0;
    case "at-most-bound-check":
      return decimalOf(at("value")).compare(decimalOf(at("bound"))) <= 0;
    case "less-than-bound-check":
      return decimalOf(at("bound")).compare(decimalOf(at("value"))) > 0;
    case "at-most-fraction-digits-check":
      return decimalOf(at("value")).scale <= wholeOf(at("digits"));
    case "multiple-of-factor-check":
      return decimalOf(at("value")).isMultipleOf(decimalOf(at("factor")));
    case "at-least-characters-check":
      return points(textOf(at("value"))).length >= wholeOf(at("count"));
    case "at-most-characters-check":
      return points(textOf(at("value"))).length <= wholeOf(at("count"));
    case "matches-pattern-check":
      return patternOf(textOf(at("pattern"))).test(textOf(at("value")));
    case "standard-format-check":
      return hasFormat(textOf(at("format")), textOf(at("value")));
    case "at-least-items-check":
      return listOf(at("value")).length >= wholeOf(at("count"));
    case "at-most-items-check":
      return listOf(at("value")).length <= wholeOf(at("count"));
    case "distinct-items-check":
      return repeatIn(listOf(at("value"))) < 0;
    case "at-least-entries-check":
      return sizeOf(at("value")) >= wholeOf(at("count"));
    case "at-most-entries-check":
      return sizeOf(at("value")) <= wholeOf(at("count"));
    case "required-properties-check": {
      const value = at("value");
      return listOf(at("properties")).every((property) => isRecord(value) && value[textOf(property)] !== undefined);
    }
    default:
      throw new NotEvaluable(name);
  }
};

const hasParameter = (type: TypeModel): boolean => JSON.stringify(type).includes('"parameter"');

interface Issue {
  rule: string;
  warning: boolean;
  path: (string | number)[];
}

const under = (key: string | number, issues: Issue[]): Issue[] => issues.map((issue) => ({ ...issue, path: [key, ...issue.path] }));

interface Checked {
  value: Val;
  issues: Issue[];
}

const errorsIn = (issues: Issue[]): Issue[] => issues.filter((issue) => !issue.warning);

const answerOf = ({ ask }: Evaluator, urn: string, input: Record<string, Val>): boolean => {
  if (partName(urn).contract === CORE) return checkOf(urn.slice(OPERATION.length), input);
  const answer = ask?.(urn, toValue(input));
  if (answer === undefined) throw new NotEvaluable(urn);
  return answer;
};

const issuesOf = (evaluator: Evaluator, use: RuleUseModel, values: Record<string, Val>, path: Issue["path"]): Issue[] => {
  const rule = ruleAt(evaluator.models, use.rule);
  if (rule === undefined) throw new NotEvaluable(use.rule);
  const broken = [{ rule: rule.urn, warning: rule.severity === "warning", path }];
  try {
    return answerOf(evaluator, rule.check, values) ? [] : broken;
  } catch (error) {
    if (error instanceof NotEvaluable) throw error;
    return broken;
  }
};

const argumentsOf = (use: RuleUseModel): Record<string, Val> => Object.fromEntries(Object.entries(use.arguments).map(([name, value]) => [name, fromValue(value)]));

const withRules = (evaluator: Evaluator, { value, issues: given }: Checked, listed: RuleUseModel[], place = "value"): Checked => {
  const isOfParts = ({ rule }: RuleUseModel): boolean => rule === REQUIRED && place === "value";
  const ofParts = (isRecord(value) ? listed.filter(isOfParts) : []).flatMap((use) =>
    listOf(argumentsOf(use)["properties"]).flatMap((property) => issuesOf(evaluator, use, { properties: [property], value }, [String(property)])),
  );
  const issues = [...given, ...ofParts];
  if (errorsIn(issues).length > 0) return { value, issues };
  const ofWhole = listed.filter((use) => !isOfParts(use)).flatMap((use) => {
    const path = use.rule === DISTINCT ? [repeatIn(Array.isArray(value) ? value : [])] : [];
    return issuesOf(evaluator, use, { ...argumentsOf(use), [place]: value }, path);
  });
  return { value, issues: [...issues, ...ofWhole] };
};

const validate = (evaluator: Evaluator, type: TypeModel, value: Val): Checked => {
  const typeIssue = (path: (string | number)[] = []): Checked => ({ value, issues: [{ rule: FITS_TYPE, warning: false, path }] });
  if ("kind" in type) {
    if (type.kind === "decimal") return value instanceof Dec ? { value, issues: [] } : typeof value === "string" && PLAIN.test(value) ? { value: Dec.parse(value), issues: [] } : typeIssue();
    if (type.kind === "string" && typeof value === "string" && points(value).some((point) => point >= 0xd800 && point <= 0xdfff)) return typeIssue();
    return typeof value === type.kind ? { value, issues: [] } : typeIssue();
  }
  if (!("ref" in type) || hasParameter(type)) return { value, issues: [] };
  const definition = definitionOf(evaluator.models, type);
  if (definition === undefined) throw new NotEvaluable(type.ref);
  const at = (inner: TypeModel): TypeModel => filled(inner, type.arguments);
  let base: Checked;
  if (definition.narrows !== undefined) base = validate(evaluator, at(definition.narrows), value);
  else if (definition.properties !== undefined) {
    if (!isRecord(value)) return typeIssue();
    const issues: Issue[] = [];
    const out: { [key: string]: Val } = {};
    for (const [key, item] of Object.entries(value)) {
      const property = own(definition.properties, key);
      if (property === undefined) {
        issues.push({ rule: UNKNOWN_KEY, warning: false, path: [key] });
        continue;
      }
      const inner = validate(evaluator, at(property.type), item);
      out[key] = inner.value;
      issues.push(...under(key, inner.issues));
    }
    base = { value: out, issues };
  } else if (definition.items !== undefined) {
    if (!Array.isArray(value)) return typeIssue();
    const item = at(definition.items);
    const items = value.map((each) => validate(evaluator, item, each));
    base = { value: items.map((each) => each.value), issues: items.flatMap((each, index) => under(index, each.issues)) };
  } else if (definition.values !== undefined) base = mapOf(evaluator, at(definition.keys ?? { kind: "string" }), at(definition.values), value);
  else if (definition.variants !== undefined && definition.tag !== undefined) {
    const { tag, variants } = definition;
    if (!isRecord(value)) return typeIssue();
    const name = own(value, tag);
    const variant = typeof name === "string" ? own(variants, name) : undefined;
    if (name === undefined || variant === undefined) return typeIssue([tag]);
    const rest = Object.fromEntries(Object.entries(value).filter(([key]) => key !== tag));
    const inner = validate(evaluator, at(variant.type), rest);
    base = { value: { [tag]: name, ...(inner.value as { [key: string]: Val }) }, issues: inner.issues };
  } else base = validate(evaluator, { kind: definition.kind as "decimal" }, value);
  return withRules(evaluator, base, definition.rules);
};

const OBJECT_KEYS = ["constructor", "prototype", "__proto__"];

const mapOf = (evaluator: Evaluator, keys: TypeModel, values: TypeModel, value: Val): Checked => {
  if (!isRecord(value)) return { value, issues: [{ rule: FITS_TYPE, warning: false, path: [] }] };
  const objectKeys = Object.keys(value).filter((key) => OBJECT_KEYS.includes(key));
  if (objectKeys.length > 0) {
    const refused = (key: string): Issue[] => {
      const issues = errorsIn(validate(evaluator, keys, key).issues);
      return issues.length > 0 ? issues : [{ rule: FITS_TYPE, warning: false, path: [] }];
    };
    return { value, issues: objectKeys.flatMap((key) => under(key, refused(key))) };
  }
  const entries = Object.entries(value).map(([key, item]) => ({ key, named: validate(evaluator, keys, key), held: validate(evaluator, values, item) }));
  const issues = entries.flatMap(({ key, named, held }) => under(key, [...named.issues, ...held.issues]));
  return { value: Object.fromEntries(entries.map(({ key, held }) => [key, held.value])), issues };
};

const accepted = ({ value, issues }: Checked): Val => (errorsIn(issues).length > 0 ? refuse(...errorsIn(issues).map(({ rule }) => rule)) : value);

const plain = (value: Val): unknown => {
  if (value instanceof Dec) return { decimal: value.toString() };
  if (Array.isArray(value)) return value.map(plain);
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .filter((key) => value[key] !== undefined)
        .sort()
        .map((key) => [key, plain(value[key])]),
    );
  }
  return value;
};

const outcome = (run: () => Val, urn?: string): Evaluated | undefined => {
  try {
    return { ok: true, value: plain(run()) };
  } catch (error) {
    if (error instanceof NotEvaluable) return undefined;
    if (error instanceof Failure) return { ok: false, rules: [...new Set(error.issues.map((issue) => issue.rule))].sort(), operation: error.operation };
    if (!(error instanceof Refused)) return { ok: false, rules: [] };
    const operation = error.operation ?? (error.rules.length > 0 ? urn : undefined);
    return { ok: false, rules: [...new Set(error.rules)].sort(), ...(operation === undefined ? {} : { operation }) };
  }
};

export const evaluateCheck = (models: Models, operation: OperationModel, input: ValueModel): Evaluated | undefined =>
  outcome(() => answerOf({ models, ask: undefined }, operation.urn, fromValue(input) as Record<string, Val>), operation.urn);

export const evaluateGuard = (models: Models, operation: OperationModel, input: ValueModel, ask?: Ask): Evaluated | undefined =>
  outcome(() => {
    const evaluator = { models, ask };
    const given = accepted(validate(evaluator, operation.input, fromValue(input)));
    accepted(withRules(evaluator, { value: given, issues: [] }, operation.rules, "input"));
    return operation.outputs.find(({ when }) => typeof when !== "object" || answerOf(evaluator, when.operation, given as Record<string, Val>))?.name;
  }, operation.urn);

export const refusalsOf = (models: Models, type: TypeModel, value: ValueModel | null, ask?: Ask): { rule: string; path: (string | number)[] }[] | undefined => {
  try {
    return errorsIn(validate({ models, ask }, type, value === null ? null : fromValue(value)).issues).map(({ rule, path }) => ({ rule, path }));
  } catch (error) {
    if (error instanceof NotEvaluable) return undefined;
    throw error;
  }
};

export const evaluateValue = (models: Models, type: TypeModel, value: ValueModel, ask?: Ask): Evaluated | undefined =>
  outcome(() => accepted(validate({ models, ask }, type, fromValue(value))));
