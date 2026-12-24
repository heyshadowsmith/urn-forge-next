import { Failure } from "../contracts/runtime.ts";
import { partName } from "../emit/typescript/names.ts";
import type { DefinitionModel, DomainModel, OperationModel, RuleUseModel, TypeModel, ValueModel } from "../model/model.ts";
import { regexOf } from "./second-pattern.ts";
import { hasFormat } from "./second-formats.ts";

export type Evaluated = { ok: true; value: unknown } | { ok: false; rules: string[]; operation?: string };

export type Ask = (operation: string, input: ValueModel) => boolean | undefined;

type Models = Map<string, DomainModel>;
type Val = Dec | string | boolean | null | undefined | Val[] | { [key: string]: Val };

interface Evaluator {
  models: Models;
  ask: Ask | undefined;
}

const CORE = "urn:urn-smith:core";
const OPERATION = `${CORE}:operation:`;
const REQUIRED = `${CORE}:rule:required-properties`;
const DISTINCT = `${CORE}:rule:distinct-items`;
const TYPE_ISSUE = `${CORE}:rule:value-fits-type`;
const UNKNOWN_KEY = `${CORE}:rule:known-key`;
const PLAIN = /^-?\d+(?:\.\d+)?$/;
const NUMBER = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;

class Refused extends Error {
  readonly rules: string[];
  operation: string | undefined;

  constructor(rules: string[]) {
    super(rules.join(", "));
    this.rules = rules;
  }
}

const within = <T>(operation: string, run: () => T): T => {
  try {
    return run();
  } catch (error) {
    if (error instanceof Refused && error.rules.length > 0) error.operation ??= operation;
    throw error;
  }
};

class NotEvaluable extends Error {}

const refuse = (...rules: string[]): never => {
  throw new Refused(rules);
};

class Dec {
  readonly units: bigint;
  readonly scale: number;

  constructor(units: bigint, scale: number) {
    let [u, s] = [units, scale];
    while (s < 0) [u, s] = [u * 10n, s + 1];
    while (s > 0 && u % 10n === 0n) [u, s] = [u / 10n, s - 1];
    this.units = u;
    this.scale = u === 0n ? 0 : s;
  }

  static parse(text: string): Dec {
    const [, sign = "", whole = "", fraction = "", power = "0"] = NUMBER.exec(text) ?? refuse();
    return new Dec(BigInt(`${sign}${whole}${fraction}`), fraction.length - Number(power));
  }

  private lifted(scale: number): bigint {
    return this.units * 10n ** BigInt(scale - this.scale);
  }

  compare(other: Dec): number {
    const scale = Math.max(this.scale, other.scale);
    const [a, b] = [this.lifted(scale), other.lifted(scale)];
    return a === b ? 0 : a < b ? -1 : 1;
  }

  toString(): string {
    const digits = (this.units < 0n ? -this.units : this.units).toString().padStart(this.scale + 1, "0");
    const text = this.scale === 0 ? digits : `${digits.slice(0, digits.length - this.scale)}.${digits.slice(digits.length - this.scale)}`;
    return this.units < 0n ? `-${text}` : text;
  }
}

const isRecord = (value: Val): value is { [key: string]: Val } => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Dec);

const own = <T>(record: { [key: string]: T }, key: string): T | undefined => (Object.hasOwn(record, key) ? record[key] : undefined);

const jsonType = (value: Val): string | undefined => {
  if (value instanceof Dec) return "number";
  if (typeof value === "string" || typeof value === "boolean") return typeof value;
  if (Array.isArray(value)) return "array";
  return typeof value === "object" && value !== null ? "object" : undefined;
};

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
    case "multiple-of-factor-check": {
      const [value, factor] = [decimalOf(at("value")), decimalOf(at("factor"))];
      const scale = Math.max(value.scale, factor.scale);
      return (value.units * 10n ** BigInt(scale - value.scale)) % (factor.units * 10n ** BigInt(scale - factor.scale)) === 0n;
    }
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
    case "distinct-items-check": {
      const list = listOf(at("value"));
      return !list.some((item, index) => list.slice(index + 1).some((other) => same(item, other)));
    }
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

const substitute = (type: TypeModel, values: Record<string, TypeModel>): TypeModel => {
  if ("parameter" in type) return values[type.parameter] ?? type;
  if ("ref" in type) return { ref: type.ref, arguments: Object.fromEntries(Object.entries(type.arguments).map(([name, value]) => [name, substitute(value, values)])) };
  return type;
};

const hasParameter = (type: TypeModel): boolean => JSON.stringify(type).includes('"parameter"');

const lookup = (models: Models, urn: string): { model: DomainModel; name: string } | undefined => {
  const { contract, name } = partName(urn);
  const model = models.get(contract);
  return model === undefined ? undefined : { model, name };
};

const definitionOf = (models: Models, urn: string): { definition: DefinitionModel; model: DomainModel } | undefined => {
  const found = lookup(models, urn);
  const definition = found?.model.definitions[found.name];
  return found === undefined || definition === undefined ? undefined : { definition, model: found.model };
};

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

const blocking = (issues: Issue[]): boolean => issues.some((issue) => !issue.warning);

const answerOf = ({ ask }: Evaluator, urn: string, input: Record<string, Val>): boolean => {
  if (partName(urn).contract === CORE) return checkOf(urn.slice(OPERATION.length), input);
  const answer = ask?.(urn, toValue(input));
  if (answer === undefined) throw new NotEvaluable(urn);
  return answer;
};

const ruleHolds = (evaluator: Evaluator, use: RuleUseModel, values: Record<string, Val>): { rule: string; warning: boolean; holds: boolean } => {
  const found = lookup(evaluator.models, use.rule);
  const rule = found?.model.rules[found.name];
  if (rule === undefined) throw new NotEvaluable(use.rule);
  const holds = (): boolean => {
    try {
      return answerOf(evaluator, rule.check, values);
    } catch (error) {
      if (error instanceof NotEvaluable) throw error;
      return false;
    }
  };
  return { rule: rule.urn, warning: rule.severity === "warning", holds: holds() };
};

const argumentsOf = (use: RuleUseModel): Record<string, Val> => Object.fromEntries(Object.entries(use.arguments).map(([name, value]) => [name, fromValue(value)]));

const withRules = (evaluator: Evaluator, checked: Checked, uses: RuleUseModel[], place = "value"): Checked => {
  const issues = [...checked.issues];
  let whole = !blocking(issues);
  for (const use of uses) {
    if (use.rule === REQUIRED && place === "value") {
      if (!isRecord(checked.value)) continue;
      const properties = listOf(argumentsOf(use)["properties"]);
      for (const property of properties) {
        const result = ruleHolds(evaluator, use, { properties: [property], value: checked.value });
        if (!result.holds) issues.push({ rule: result.rule, warning: result.warning, path: [String(property)] });
        if (!result.holds && !result.warning) whole = false;
      }
      continue;
    }
    if (!whole) continue;
    const result = ruleHolds(evaluator, use, { ...argumentsOf(use), [place]: checked.value });
    const list = Array.isArray(checked.value) ? checked.value : [];
    const second = list.findIndex((item, index) => list.slice(0, index).some((other) => same(item, other)));
    if (!result.holds) issues.push({ rule: result.rule, warning: result.warning, path: use.rule === DISTINCT ? [second] : [] });
  }
  return { value: checked.value, issues };
};

const validate = (evaluator: Evaluator, type: TypeModel, value: Val): Checked => {
  const typeIssue = (path: (string | number)[] = []): Checked => ({ value, issues: [{ rule: TYPE_ISSUE, warning: false, path }] });
  if ("kind" in type) {
    if (type.kind === "decimal") return value instanceof Dec ? { value, issues: [] } : typeof value === "string" && PLAIN.test(value) ? { value: Dec.parse(value), issues: [] } : typeIssue();
    if (type.kind === "string" && typeof value === "string" && points(value).some((point) => point >= 0xd800 && point <= 0xdfff)) return typeIssue();
    return typeof value === type.kind ? { value, issues: [] } : typeIssue();
  }
  if (!("ref" in type) || hasParameter(type)) return { value, issues: [] };
  const found = definitionOf(evaluator.models, type.ref);
  if (found === undefined) throw new NotEvaluable(type.ref);
  const { definition } = found;
  const at = (inner: TypeModel): TypeModel => substitute(inner, type.arguments);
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
  else if (definition.variants !== undefined) {
    const variants = Object.entries(definition.variants);
    const { tag } = definition;
    if (tag !== undefined) {
      const name = isRecord(value) ? own(value, tag) : undefined;
      const variant = typeof name === "string" ? own(definition.variants, name) : undefined;
      if (!isRecord(value)) return typeIssue();
      if (variant === undefined) return typeIssue([tag]);
      const rest = Object.fromEntries(Object.entries(value).filter(([key]) => key !== tag));
      const inner = validate(evaluator, at(variant.type), rest);
      base = { value: { [tag]: name, ...(inner.value as { [key: string]: Val }) }, issues: inner.issues };
    } else {
      const variant = variants.find(([, each]) => (each.json ?? "object") === jsonType(value));
      if (variant === undefined) return typeIssue();
      base = validate(evaluator, at(variant[1].type), value);
    }
  } else base = validate(evaluator, { kind: definition.kind as "decimal" }, value);
  return withRules(evaluator, base, definition.rules);
};

const OBJECT_KEYS = ["constructor", "prototype", "__proto__"];

const mapOf = (evaluator: Evaluator, keys: TypeModel, values: TypeModel, value: Val): Checked => {
  if (!isRecord(value)) return { value, issues: [{ rule: TYPE_ISSUE, warning: false, path: [] }] };
  const objectKeys = Object.keys(value).filter((key) => OBJECT_KEYS.includes(key));
  if (objectKeys.length > 0) {
    const refused = (key: string): Issue[] => {
      const issues = validate(evaluator, keys, key).issues.filter((issue) => !issue.warning);
      return issues.length > 0 ? issues : [{ rule: TYPE_ISSUE, warning: false, path: [] }];
    };
    return { value, issues: objectKeys.flatMap((key) => under(key, refused(key))) };
  }
  const issues: Issue[] = [];
  const out: { [key: string]: Val } = {};
  for (const [key, item] of Object.entries(value)) {
    issues.push(...under(key, validate(evaluator, keys, key).issues));
    const inner = validate(evaluator, values, item);
    out[key] = inner.value;
    issues.push(...under(key, inner.issues));
  }
  return { value: out, issues };
};

const errorsIn = (issues: Issue[]): string[] => issues.filter((issue) => !issue.warning).map((issue) => issue.rule);

const checked = (evaluator: Evaluator, type: TypeModel, value: Val): Val => {
  const { value: read, issues } = validate(evaluator, type, value);
  return blocking(issues) ? refuse(...errorsIn(issues)) : read;
};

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

const outcome = (run: () => Val): Evaluated | undefined => {
  try {
    return { ok: true, value: plain(run()) };
  } catch (error) {
    if (error instanceof NotEvaluable) return undefined;
    if (error instanceof Failure) return { ok: false, rules: [...new Set(error.issues.map((issue) => issue.rule))].sort(), operation: error.operation };
    if (error instanceof Refused) return { ok: false, rules: [...new Set(error.rules)].sort(), ...(error.operation === undefined ? {} : { operation: error.operation }) };
    return { ok: false, rules: [] };
  }
};

export const evaluateCheck = (models: Models, operation: OperationModel, input: ValueModel): Evaluated | undefined =>
  outcome(() => within(operation.urn, () => answerOf({ models, ask: undefined }, operation.urn, fromValue(input) as Record<string, Val>)));

export const evaluateGuard = (models: Models, operation: OperationModel, input: ValueModel, ask?: Ask): Evaluated | undefined =>
  outcome(() =>
    within(operation.urn, () => {
      const evaluator = { models, ask };
      const given = checked(evaluator, operation.input, fromValue(input));
      const { issues } = withRules(evaluator, { value: given, issues: [] }, operation.rules, "input");
      if (blocking(issues)) refuse(...errorsIn(issues));
      return operation.outputs.find(({ when }) => typeof when !== "object" || answerOf(evaluator, when.operation, given as Record<string, Val>))?.name;
    }),
  );

export const refusalsOf = (models: Models, type: TypeModel, value: ValueModel | null, ask?: Ask): { rule: string; path: (string | number)[] }[] | undefined => {
  try {
    return validate({ models, ask }, type, value === null ? null : fromValue(value))
      .issues.filter((issue) => !issue.warning)
      .map(({ rule, path }) => ({ rule, path }));
  } catch (error) {
    if (error instanceof NotEvaluable) return undefined;
    throw error;
  }
};

export const evaluateValue = (models: Models, type: TypeModel, value: ValueModel, ask?: Ask): Evaluated | undefined => outcome(() => checked({ models, ask }, type, fromValue(value)));
