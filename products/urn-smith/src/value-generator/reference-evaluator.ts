import { implementation } from "../contracts/core.implementation.ts";
import { Decimal, Failure } from "../contracts/runtime.ts";
import { partName } from "../emit/typescript/names.ts";
import { conditionsOf, type BodyModel, type DefinitionModel, type DomainModel, type OperationModel, type OutputModel, type RuleUseModel, type TypeModel, type ValueModel } from "../model/model.ts";

export type Evaluated = { ok: true; value: unknown } | { ok: false; rules: string[]; operation?: string };

type Models = Map<string, DomainModel>;
type Fn = (input: Record<string, Val>) => Val;
type Val = Dec | string | boolean | null | undefined | Val[] | { [key: string]: Val } | Fn;
type Mode = "down" | "up" | "floor" | "ceiling" | "half-up" | "half-even";

const CORE = "urn:urn-smith:core";
const OPERATION = `${CORE}:operation:`;
const REQUIRED = `${CORE}:rule:required-properties`;
const TYPE_ISSUE = `${CORE}:rule:value-fits-type`;
const UNKNOWN_KEY = `${CORE}:rule:known-key`;
const PLAIN = /^-?\d+(?:\.\d+)?$/;
const NUMBER = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;

class Refused extends Error {
  readonly rules: string[];
  readonly crash: boolean;
  operation: string | undefined;

  constructor(rules: string[], crash = false) {
    super(rules.join(", "));
    this.rules = rules;
    this.crash = crash;
  }
}

const within = <T>(operation: string, run: () => T): T => {
  try {
    return run();
  } catch (error) {
    if (error instanceof Refused && !error.crash && error.operation === undefined) error.operation = operation;
    throw error;
  }
};

class NotEvaluable extends Error {}

const refuse = (...rules: string[]): never => {
  throw new Refused(rules, rules.length === 0);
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

  add(other: Dec): Dec {
    const scale = Math.max(this.scale, other.scale);
    return new Dec(this.lifted(scale) + other.lifted(scale), scale);
  }

  times(other: Dec): Dec {
    return new Dec(this.units * other.units, this.scale + other.scale);
  }

  toString(): string {
    const digits = (this.units < 0n ? -this.units : this.units).toString().padStart(this.scale + 1, "0");
    const text = this.scale === 0 ? digits : `${digits.slice(0, digits.length - this.scale)}.${digits.slice(digits.length - this.scale)}`;
    return this.units < 0n ? `-${text}` : text;
  }
}

const rounded = (numerator: bigint, denominator: bigint, mode: Mode): bigint => {
  const [n, d] = denominator < 0n ? [-numerator, -denominator] : [numerator, denominator];
  const truncated = n / d;
  const rest = n - truncated * d;
  if (rest === 0n) return truncated;
  const away = truncated + (n < 0n ? -1n : 1n);
  const twice = (rest < 0n ? -rest : rest) * 2n;
  const half = twice === d ? 0 : twice > d ? 1 : -1;
  if (mode === "down") return truncated;
  if (mode === "up") return away;
  if (mode === "floor") return n < 0n ? away : truncated;
  if (mode === "ceiling") return n > 0n ? away : truncated;
  if (half !== 0) return half > 0 ? away : truncated;
  return mode === "half-up" || truncated % 2n !== 0n ? away : truncated;
};

const fail = (): never => {
  throw new Refused([]);
};

const wholeOf = (value: Val): number => {
  if (!(value instanceof Dec) || value.scale !== 0 || value.units < 0n || value.units > BigInt(Number.MAX_SAFE_INTEGER)) return fail();
  return Number(value.units);
};

const divide = (dividend: Dec, divisor: Dec, scale: number, mode: Mode): Dec => {
  if (divisor.units === 0n) return fail();
  const numerator = dividend.units * 10n ** BigInt(scale + divisor.scale);
  const denominator = divisor.units * 10n ** BigInt(dividend.scale);
  return new Dec(rounded(numerator, denominator, mode), scale);
};

const floorRoot = (value: bigint): bigint => {
  if (value < 2n) return value;
  let [low, high] = [1n, value];
  while (low < high) {
    const middle = (low + high + 1n) / 2n;
    if (middle * middle <= value) low = middle;
    else high = middle - 1n;
  }
  return low;
};

const root = (value: Dec, scale: number, mode: Mode): Dec => {
  if (value.units < 0n) return fail();
  const numerator = value.units * 10n ** BigInt(2 * scale);
  const denominator = 10n ** BigInt(value.scale);
  const whole = floorRoot(numerator * denominator) / denominator;
  if (whole * whole * denominator === numerator) return new Dec(whole, scale);
  const odd = 2n * whole + 1n;
  const side = 4n * numerator === odd * odd * denominator ? 0 : 4n * numerator > odd * odd * denominator ? 1 : -1;
  const up = mode === "up" || mode === "ceiling" || (mode.startsWith("half") && (side > 0 || (side === 0 && (mode === "half-up" || whole % 2n === 1n))));
  return new Dec(up ? whole + 1n : whole, scale);
};

const isRecord = (value: Val): value is { [key: string]: Val } => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Dec);

const own = <T>(record: { [key: string]: T }, key: string): T | undefined => (Object.hasOwn(record, key) ? record[key] : undefined);

const jsonType = (value: Val): string | undefined => {
  if (value instanceof Dec) return "number";
  if (typeof value === "string" || typeof value === "boolean") return typeof value;
  if (Array.isArray(value)) return "array";
  return typeof value === "object" && value !== null ? "object" : undefined;
};

const points = (text: string): number[] => [...text].map((character) => character.codePointAt(0) ?? 0);

const byPoints = (left: string, right: string): number => {
  const [a, b] = [points(left), points(right)];
  for (let index = 0; index < a.length && index < b.length; index += 1) {
    if (a[index] !== b[index]) return (a[index] ?? 0) - (b[index] ?? 0);
  }
  return a.length - b.length;
};

const order = (left: Val, right: Val): number => (left instanceof Dec && right instanceof Dec ? left.compare(right) : byPoints(String(left), String(right)));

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

const toRuntime = (value: Val): unknown => {
  if (value instanceof Dec) return Decimal.of(value.toString());
  if (Array.isArray(value)) return value.map(toRuntime);
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toRuntime(item)]));
  return value;
};

const fromRuntime = (value: unknown): Val => {
  if (value instanceof Decimal) return Dec.parse(value.toString());
  if (Array.isArray(value)) return value.map(fromRuntime);
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fromRuntime(item)]));
  return value as Val;
};

const SHARED: Record<string, keyof typeof implementation> = {
  matches: "matches",
  "has-format": "hasFormat",
  "case-fold": "caseFold",
  sha256: "sha256",
  "timestamp-of": "timestampOf",
  "duration-of": "durationOf",
  date: "date",
  parts: "parts",
  "from-parts": "fromParts",
  "format-time": "formatTime",
};

const shared = (name: keyof typeof implementation, input: Record<string, Val>): Val => {
  try {
    return fromRuntime((implementation[name] as (value: unknown) => unknown)(toRuntime(input)));
  } catch (error) {
    if (error instanceof Failure) throw new Refused(error.issues.map((issue) => issue.rule));
    throw error;
  }
};

const decimalOf = (value: Val): Dec => (value instanceof Dec ? value : refuse());
const textOf = (value: Val): string => (typeof value === "string" ? value : refuse());
const listOf = (value: Val): Val[] => (Array.isArray(value) ? value : refuse());
const fnOf = (value: Val): Fn => (typeof value === "function" ? value : refuse());

const descendants = (root: Val, children: string[], maps: string[]): Val[] => {
  const found: Val[] = [];
  const visit = (node: Val): void => {
    found.push(node);
    for (const name of children) {
      const child = isRecord(node) ? own(node, name) : undefined;
      if (child === undefined) continue;
      if (Array.isArray(child)) child.forEach(visit);
      else if (maps.includes(name) && isRecord(child)) for (const key of Object.keys(child).sort(byPoints)) visit(child[key]);
      else visit(child);
    }
  };
  visit(root);
  return found;
};

const reaches = (links: Val[], from: Fn, to: Fn): Val[] => {
  const id = (value: Val): string => (value instanceof Dec ? `d${value.toString()}` : `s${String(value)}`);
  const next = new Map<string, Val[]>();
  const starts = new Map<string, Val>();
  for (const item of links) {
    const [start, end] = [from({ item }), to({ item })];
    starts.set(id(start), start);
    next.set(id(start), [...(next.get(id(start)) ?? []), end]);
  }
  const pairs: { from: Val; to: Val }[] = [];
  for (const start of starts.values()) {
    const seen = new Map<string, Val>();
    const queue = [...(next.get(id(start)) ?? [])];
    for (let key = queue.shift(); key !== undefined || queue.length > 0; key = queue.shift()) {
      if (seen.has(id(key))) continue;
      seen.set(id(key), key);
      queue.push(...(next.get(id(key)) ?? []));
    }
    for (const end of seen.values()) pairs.push({ from: start, to: end });
  }
  return pairs.sort((left, right) => order(left.from, right.from) || order(left.to, right.to));
};

const primitive = (name: string, input: Record<string, Val>, maps: string[]): Val => {
  const sharedName = SHARED[name];
  if (sharedName !== undefined) return shared(sharedName, input);
  const at = (key: string): Val => input[key];
  switch (name) {
    case "equals":
      return same(at("left"), at("right"));
    case "less-than":
      return order(at("left"), at("right")) < 0;
    case "add":
      return decimalOf(at("left")).add(decimalOf(at("right")));
    case "negate":
      return new Dec(-decimalOf(at("value")).units, decimalOf(at("value")).scale);
    case "multiply":
      return decimalOf(at("left")).times(decimalOf(at("right")));
    case "divide":
      return divide(decimalOf(at("dividend")), decimalOf(at("divisor")), wholeOf(at("scale")), textOf(at("mode")) as Mode);
    case "power": {
      const base = decimalOf(at("base"));
      const exponent = wholeOf(at("exponent"));
      return new Dec(base.units ** BigInt(exponent), base.scale * exponent);
    }
    case "square-root":
      return root(decimalOf(at("value")), wholeOf(at("scale")), textOf(at("mode")) as Mode);
    case "scale-of":
      return new Dec(BigInt(decimalOf(at("value")).scale), 0);
    case "concatenate":
      return `${textOf(at("left"))}${textOf(at("right"))}`;
    case "code-points":
      return [...textOf(at("text"))];
    case "code-point": {
      const found = points(textOf(at("text")));
      return found.length === 1 ? new Dec(BigInt(found[0] ?? 0), 0) : fail();
    }
    case "to-decimal":
      return PLAIN.test(textOf(at("text"))) ? Dec.parse(textOf(at("text"))) : fail();
    case "to-string":
      return decimalOf(at("value")).toString();
    case "at": {
      const list = listOf(at("list"));
      const index = decimalOf(at("index"));
      return index.scale === 0 && index.units >= 0n && index.units < BigInt(list.length) ? list[Number(index.units)] : fail();
    }
    case "append":
      return [...listOf(at("list")), at("item")];
    case "reduce": {
      const step = fnOf(at("step"));
      return listOf(at("list")).reduce<Val>((total, item) => step({ item, total }), at("start"));
    }
    case "descendants":
      return descendants(at("root"), listOf(at("children")).map((child) => textOf(child)), at("maps") === undefined ? maps : listOf(at("maps")).map((child) => textOf(child)));
    case "reaches":
      return reaches(listOf(at("links")), fnOf(at("from")), fnOf(at("to")));
    case "entries": {
      const map = at("map");
      if (!isRecord(map)) return refuse();
      return Object.keys(map)
        .filter((key) => map[key] !== undefined)
        .sort(byPoints)
        .map((key) => ({ key, value: map[key] }));
    }
    case "fail":
      return fail();
    case "one-of-choices-check":
      return listOf(at("choices")).some((choice) => same(choice, at("value")));
    case "at-least-bound-check":
      return order(at("value"), at("bound")) >= 0;
    case "more-than-bound-check":
      return order(at("bound"), at("value")) < 0;
    case "at-most-bound-check":
      return order(at("value"), at("bound")) <= 0;
    case "less-than-bound-check":
      return order(at("bound"), at("value")) > 0;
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
      return shared("matches", { text: at("value"), regex: at("pattern") });
    case "standard-format-check":
      return shared("hasFormat", { text: at("value"), format: at("format") });
    case "at-least-items-check":
      return listOf(at("value")).length >= wholeOf(at("count"));
    case "at-most-items-check":
      return listOf(at("value")).length <= wholeOf(at("count"));
    case "distinct-items-check": {
      const list = listOf(at("value"));
      return !list.some((item, index) => list.slice(index + 1).some((other) => same(item, other)));
    }
    case "at-least-entries-check":
      return listOf(primitive("entries", { map: at("value") }, [])).length >= wholeOf(at("count"));
    case "at-most-entries-check":
      return listOf(primitive("entries", { map: at("value") }, [])).length <= wholeOf(at("count"));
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

const operationOf = (models: Models, urn: string): OperationModel | undefined => {
  const found = lookup(models, urn);
  return found?.model.operations[found.name];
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

const ruleHolds = (models: Models, use: RuleUseModel, values: Record<string, Val>): { rule: string; warning: boolean; holds: boolean } => {
  const found = lookup(models, use.rule);
  const rule = found?.model.rules[found.name];
  if (rule === undefined) throw new NotEvaluable(use.rule);
  const check = operationOf(models, rule.check);
  if (check === undefined) throw new NotEvaluable(rule.check);
  try {
    return { rule: rule.urn, warning: rule.severity === "warning", holds: callOperation(models, check, values) === true };
  } catch (error) {
    if (error instanceof Refused) return { rule: rule.urn, warning: rule.severity === "warning", holds: false };
    throw error;
  }
};

const argumentsOf = (use: RuleUseModel): Record<string, Val> => Object.fromEntries(Object.entries(use.arguments).map(([name, value]) => [name, fromValue(value)]));

const withRules = (models: Models, checked: Checked, uses: RuleUseModel[], extra: Record<string, Val> = {}, place = "value"): Checked => {
  const issues = [...checked.issues];
  for (const use of uses) {
    if (use.rule === REQUIRED && place === "value") {
      if (!isRecord(checked.value)) continue;
      const properties = listOf(argumentsOf(use)["properties"]);
      for (const property of properties) {
        const result = ruleHolds(models, use, { properties: [property], value: checked.value });
        if (!result.holds) issues.push({ rule: result.rule, warning: result.warning, path: [String(property)] });
      }
      continue;
    }
    if (blocking(issues)) continue;
    const result = ruleHolds(models, use, { ...argumentsOf(use), ...extra, [place]: checked.value });
    if (!result.holds) issues.push({ rule: result.rule, warning: result.warning, path: [] });
  }
  return { value: checked.value, issues };
};

const validate = (models: Models, type: TypeModel, value: Val): Checked => {
  const typeIssue = (path: (string | number)[] = []): Checked => ({ value, issues: [{ rule: TYPE_ISSUE, warning: false, path }] });
  if ("kind" in type) {
    if (type.kind === "decimal") return value instanceof Dec ? { value, issues: [] } : typeof value === "string" && PLAIN.test(value) ? { value: Dec.parse(value), issues: [] } : typeIssue();
    return typeof value === type.kind ? { value, issues: [] } : typeIssue();
  }
  if ("list" in type) {
    if (!Array.isArray(value)) return typeIssue();
    const items = value.map((item) => validate(models, type.list, item));
    return { value: items.map((item) => item.value), issues: items.flatMap((item, index) => under(index, item.issues)) };
  }
  if ("map" in type) return mapOf(models, { kind: "string" }, type.map, value);
  if ("function" in type) return typeof value === "function" ? { value, issues: [] } : typeIssue();
  if (!("ref" in type) || hasParameter(type)) return { value, issues: [] };
  const found = definitionOf(models, type.ref);
  if (found === undefined) throw new NotEvaluable(type.ref);
  const { definition } = found;
  const at = (inner: TypeModel): TypeModel => substitute(inner, type.arguments);
  let base: Checked;
  if (definition.narrows !== undefined) base = validate(models, at(definition.narrows), value);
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
      const inner = validate(models, at(property.type), item);
      out[key] = inner.value;
      issues.push(...under(key, inner.issues));
    }
    base = { value: out, issues };
  } else if (definition.items !== undefined) base = validate(models, { list: at(definition.items) }, value);
  else if (definition.values !== undefined) base = mapOf(models, at(definition.keys ?? { kind: "string" }), at(definition.values), value);
  else if (definition.variants !== undefined) {
    const variants = Object.entries(definition.variants);
    const { tag } = definition;
    if (tag !== undefined) {
      const name = isRecord(value) ? own(value, tag) : undefined;
      const variant = typeof name === "string" ? own(definition.variants, name) : undefined;
      if (!isRecord(value)) return typeIssue();
      if (variant === undefined) return typeIssue([tag]);
      const rest = Object.fromEntries(Object.entries(value).filter(([key]) => key !== tag));
      const inner = validate(models, at(variant.type), rest);
      base = { value: { [tag]: name, ...(inner.value as { [key: string]: Val }) }, issues: inner.issues };
    } else {
      const variant = variants.find(([, each]) => (each.json ?? "object") === jsonType(value));
      if (variant === undefined) return typeIssue();
      base = validate(models, at(variant[1].type), value);
    }
  } else base = validate(models, { kind: definition.kind as "decimal" }, value);
  return withRules(models, base, definition.rules);
};

const OBJECT_KEYS = ["constructor", "prototype", "__proto__"];

const mapOf = (models: Models, keys: TypeModel, values: TypeModel, value: Val): Checked => {
  if (!isRecord(value)) return { value, issues: [{ rule: TYPE_ISSUE, warning: false, path: [] }] };
  const objectKeys = Object.keys(value).filter((key) => OBJECT_KEYS.includes(key));
  if (objectKeys.length > 0) {
    const refused = (key: string): Issue[] => {
      const issues = validate(models, keys, key).issues.filter((issue) => !issue.warning);
      return issues.length > 0 ? issues : [{ rule: TYPE_ISSUE, warning: false, path: [] }];
    };
    return { value, issues: objectKeys.flatMap((key) => under(key, refused(key))) };
  }
  const issues: Issue[] = [];
  const out: { [key: string]: Val } = {};
  for (const [key, item] of Object.entries(value)) {
    issues.push(...under(key, validate(models, keys, key).issues));
    const inner = validate(models, values, item);
    out[key] = inner.value;
    issues.push(...under(key, inner.issues));
  }
  return { value: out, issues };
};

const cast = (models: Models, type: TypeModel, value: Val): Val => {
  const checked = validate(models, type, value);
  const errors = checked.issues.filter((issue) => !issue.warning).map((issue) => issue.rule);
  return errors.length > 0 ? refuse(...errors) : checked.value;
};

const ensure = (models: Models, value: Val, uses: RuleUseModel[], extra: Record<string, Val>, place: string): void => {
  if (uses.length === 0) return;
  const errors = withRules(models, { value, issues: [] }, uses, extra, place).issues.filter((issue) => !issue.warning);
  if (errors.length > 0) refuse(...errors.map((issue) => issue.rule));
};

interface Env {
  values: Map<string, Val>;
  types: Map<string, TypeModel>;
}

const bound = (env: Env, name: string, value: Val, type: TypeModel): Env => ({ values: new Map([...env.values, [name, value]]), types: new Map([...env.types, [name, type]]) });

const rooted = (input: Val, type: TypeModel): Env => ({ values: new Map([["input", input]]), types: new Map([["input", type]]) });

const fieldsOf = (models: Models, type: TypeModel): DefinitionModel["properties"] => {
  if (!("ref" in type)) return undefined;
  const found = definitionOf(models, type.ref);
  if (found === undefined) return undefined;
  const { definition } = found;
  if (definition.narrows !== undefined) return fieldsOf(models, substitute(definition.narrows, type.arguments));
  if (definition.properties === undefined) return undefined;
  return Object.fromEntries(Object.entries(definition.properties).map(([name, property]) => [name, { ...property, type: substitute(property.type, type.arguments) }]));
};

const pathType = (models: Models, env: Env, node: { path: string[]; type: TypeModel }): TypeModel => {
  const [first = "", ...rest] = node.path;
  let type = env.types.get(first) ?? node.type;
  for (const name of rest) {
    const property = own(fieldsOf(models, type) ?? {}, name);
    if (property?.required !== true) return node.type;
    type = property.type;
  }
  const narrowed = "ref" in type && definitionOf(models, type.ref)?.definition.kind === "union" && JSON.stringify(type) !== JSON.stringify(node.type);
  return narrowed ? node.type : type;
};

const staticType = (models: Models, env: Env, node: BodyModel, target?: TypeModel): TypeModel => {
  if ("path" in node) return pathType(models, env, node);
  if ("value" in node && "definition" in node) return node.definition;
  if ("make" in node) return node.make;
  if ("let" in node) return staticType(models, bound(env, node.let, undefined, staticType(models, env, node.value)), node.in, target);
  if ("call" in node) {
    if (node.call === `${OPERATION}if`) return target ?? node.type;
    if (node.call === `${OPERATION}and` || node.call === `${OPERATION}or` || node.call === `${OPERATION}has` || node.call === `${OPERATION}variant`) return node.type;
    const output = operationOf(models, node.call)?.outputs[0]?.value;
    return output !== undefined && ("ref" in output || !hasParameter(output)) ? output : node.type;
  }
  return node.type;
};

const seam = (models: Models, env: Env, node: BodyModel, value: Val, target: TypeModel | undefined): Val => {
  if (target === undefined || !("ref" in target) || hasParameter(target)) return value;
  return JSON.stringify(staticType(models, env, node, target)) === JSON.stringify(target) ? value : cast(models, target, value);
};

const read = (value: Val, name: string): Val => {
  if (value === undefined) return refuse();
  return isRecord(value) ? own(value, name) : undefined;
};

const objectOf = (models: Models, env: Env, given: Record<string, BodyModel>, properties: DefinitionModel["properties"]): { [key: string]: Val } =>
  Object.fromEntries(Object.entries(given).map(([name, node]) => [name, compiled(models, env, node, own(properties ?? {}, name)?.type)]));

const compiled = (models: Models, env: Env, node: BodyModel, target?: TypeModel): Val => seam(models, env, node, evaluate(models, env, node, target), target);

const variantName = (models: Models, union: TypeModel, value: Val): string => {
  const found = "ref" in union ? definitionOf(models, union.ref)?.definition : undefined;
  if (found?.tag !== undefined) return isRecord(value) ? String(value[found.tag] ?? "") : "";
  const byJson = Object.fromEntries(Object.entries(found?.variants ?? {}).map(([name, variant]) => [variant.json ?? name, name]));
  return byJson[jsonType(value) ?? ""] ?? "";
};

const callNode = (models: Models, env: Env, node: Extract<BodyModel, { call: string }>, target: TypeModel | undefined): Val => {
  const argument = (name: string): BodyModel | undefined => node.with[name];
  const name = node.call.startsWith(OPERATION) ? node.call.slice(OPERATION.length) : undefined;
  if (name === "if") {
    const [condition, then, otherwise] = ["condition", "then", "else"].map(argument);
    if (condition === undefined || then === undefined || otherwise === undefined) return undefined;
    return compiled(models, env, condition) === true ? compiled(models, env, then, target) : compiled(models, env, otherwise, target);
  }
  const [left, right] = ["left", "right"].map(argument);
  if ((name === "and" || name === "or") && left !== undefined && right !== undefined) {
    const first = compiled(models, env, left);
    if (name === "and" ? first !== true : first === true) return first;
    return compiled(models, env, right);
  }
  const value = argument("value");
  if (name === "has" && value !== undefined && "path" in value) {
    const [first = "", ...rest] = value.path;
    const parent = rest.slice(0, -1).reduce<Val>((at, key) => read(at, key), env.values.get(first));
    const key = rest.at(-1) ?? "";
    return isRecord(parent) && Object.hasOwn(parent, key) && parent[key] !== undefined;
  }
  if (name === "variant" && value !== undefined) return variantName(models, staticType(models, env, value), evaluate(models, env, value));
  const operation = operationOf(models, node.call);
  if (operation === undefined) throw new NotEvaluable(node.call);
  const input = operation.input;
  const object = objectOf(models, env, node.with, fieldsOf(models, input));
  const rules = "ref" in input && !hasParameter(input) ? (definitionOf(models, input.ref)?.definition.rules ?? []) : [];
  const given = rules.some((use) => use.rule !== REQUIRED) ? (cast(models, input, object) as { [key: string]: Val }) : object;
  if (operation.body === "none" && partName(node.call).contract === CORE) {
    const root = argument("root");
    const maps = name === "descendants" && root !== undefined ? Object.entries(fieldsOf(models, staticType(models, env, root)) ?? {}).filter(([, property]) => isMapType(models, property.type)).map(([key]) => key) : [];
    return within(node.call, () => primitive(name ?? "", given, maps));
  }
  return callOperation(models, operation, given);
};

const isMapType = (models: Models, type: TypeModel): boolean => "map" in type || ("ref" in type && definitionOf(models, type.ref)?.definition.kind === "map");

const evaluate = (models: Models, env: Env, node: BodyModel, target?: TypeModel): Val => {
  if ("path" in node) {
    const [first = "", ...rest] = node.path;
    return rest.reduce<Val>((at, name) => read(at, name), env.values.get(first));
  }
  if ("literal" in node) return fromValue(node.literal);
  if ("value" in node && "definition" in node) return hasParameter(node.definition) ? fromValue(node.value) : cast(models, node.definition, fromValue(node.value));
  if ("let" in node) return evaluate(models, bound(env, node.let, evaluate(models, env, node.value), staticType(models, env, node.value)), node.in, target);
  if ("call" in node) return callNode(models, env, node, target);
  if ("make" in node) return cast(models, node.make, objectOf(models, env, node.properties, fieldsOf(models, node.make)));
  if ("apply" in node) return fnOf(compiled(models, env, node.apply))(objectOf(models, env, node.with, undefined));
  const { each, gives } = node;
  const takes: Record<string, TypeModel> = "function" in node.type ? node.type.function.takes : {};
  return (input: Record<string, Val>) => compiled(models, Object.entries(each).reduce((at, [take, name]) => bound(at, name, input[take], takes[take] ?? { open: "any" }), env), gives);
};

const callOperation = (models: Models, operation: OperationModel, input: Record<string, Val>): Val => {
  if (operation.body === "none") {
    if (partName(operation.urn).contract === CORE) return within(operation.urn, () => primitive(operation.urn.slice(OPERATION.length), input, []));
    throw new NotEvaluable(operation.urn);
  }
  const { body } = operation;
  const [first] = operation.outputs;
  if (first === undefined) return undefined;
  return within(operation.urn, () => {
    ensureInput(models, operation, input);
    const result = compiled(models, rooted(input, operation.input), body, first.value);
    ensureOutput(models, first, input, result);
    return result;
  });
};

const ensureInput = (models: Models, operation: OperationModel, input: Val): void => {
  for (const use of operation.rules) ensure(models, input, [use], argumentsOf(use), "input");
};

const ensureOutput = (models: Models, output: OutputModel, input: Val, result: Val): void => {
  for (const use of output.rules) ensure(models, result, [use], { ...argumentsOf(use), input }, "output");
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
    if (error instanceof Refused) return { ok: false, rules: [...new Set(error.rules)].sort(), ...(error.operation === undefined ? {} : { operation: error.operation }) };
    return { ok: false, rules: [] };
  }
};

const callsOf = (node: BodyModel): string[] => {
  if ("call" in node) return [node.call, ...Object.values(node.with).flatMap(callsOf)];
  if ("let" in node) return [...callsOf(node.value), ...callsOf(node.in)];
  if ("make" in node) return Object.values(node.properties).flatMap(callsOf);
  if ("apply" in node) return [...callsOf(node.apply), ...Object.values(node.with).flatMap(callsOf)];
  if ("each" in node) return callsOf(node.gives);
  return [];
};

const calledBy = (operation: OperationModel): string[] => [...(operation.body === "none" ? [] : callsOf(operation.body)), ...conditionsOf(operation)];

export const evaluable = (models: Models, operation: OperationModel, seen = new Set<string>()): boolean => {
  if (seen.has(operation.urn)) return true;
  seen.add(operation.urn);
  return calledBy(operation).every((urn) => {
    const called = operationOf(models, urn);
    if (called === undefined) return false;
    if (called.body === "none") return partName(urn).contract === CORE;
    return evaluable(models, called, seen);
  });
};

export const evaluateOperation = (models: Models, operation: OperationModel, input: ValueModel): Evaluated | undefined =>
  outcome(() => callOperation(models, operation, fromValue(input) as Record<string, Val>));

export const evaluateGuard = (models: Models, operation: OperationModel, input: ValueModel): Evaluated | undefined =>
  outcome(() =>
    within(operation.urn, () => {
      const given = fromValue(input);
      ensureInput(models, operation, given);
      for (const output of operation.outputs) {
        if (typeof output.when !== "object") return output.name;
        const condition = operationOf(models, output.when.operation);
        if (condition === undefined) throw new NotEvaluable(output.when.operation);
        if (callOperation(models, condition, given as Record<string, Val>) === true) return output.name;
      }
      return undefined;
    }),
  );

const refusalsOfVal = (models: Models, type: TypeModel, value: Val): { rule: string; path: (string | number)[] }[] | undefined => {
  try {
    return validate(models, type, value)
      .issues.filter((issue) => !issue.warning)
      .map(({ rule, path }) => ({ rule, path }));
  } catch (error) {
    if (error instanceof NotEvaluable) return undefined;
    throw error;
  }
};

export const refusalsOf = (models: Models, type: TypeModel, value: ValueModel | null): { rule: string; path: (string | number)[] }[] | undefined =>
  refusalsOfVal(models, type, value === null ? null : fromValue(value));

export const refusalsWithFunctions = (models: Models, type: TypeModel, entries: Record<string, ValueModel | "function">): { rule: string; path: (string | number)[] }[] | undefined =>
  refusalsOfVal(models, type, Object.fromEntries(Object.entries(entries).map(([key, entry]): [string, Val] => [key, entry === "function" ? () => undefined : fromValue(entry)])));

export const evaluateValue = (models: Models, type: TypeModel, value: ValueModel): Evaluated | undefined =>
  outcome(() => {
    const checked = validate(models, type, fromValue(value));
    const errors = checked.issues.filter((issue) => !issue.warning).map((issue) => issue.rule);
    return errors.length > 0 ? refuse(...errors) : checked.value;
  });
