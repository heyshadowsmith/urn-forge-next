import * as v from "valibot";

export type Mode = "down" | "up" | "floor" | "ceiling" | "half-up" | "half-even";

export class Failure extends Error {
  readonly operation: string;
  readonly reason: string;
  readonly issues: RuleIssue[];

  constructor(operation: string, reason: string, issues: RuleIssue[] = []) {
    super(`${operation}: ${reason}`);
    this.name = "Failure";
    this.operation = operation;
    this.reason = reason;
    this.issues = issues;
  }
}

const FITS = "urn:urn-smith:core:rule:value-fits-type";
const RETURNS = "urn:urn-smith:scenario-checking:rule:implementation-returns";
export const LISTED_TRANSITION = "urn:urn-smith:scenario-checking:rule:listed-transition";

const PLAIN = /^-?\d+(?:\.\d+)?$/;
const NUMBER = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;

const MOST_DIGITS = 10_000;
const MOST_EXPONENT = 10_000;
const MOST_LEVELS = 500;

const zerosAtEnd = (units: bigint, most: number): number => {
  if (units % 10n !== 0n) return 0;
  const digits = units.toString();
  let count = 0;
  while (count < most && digits[digits.length - 1 - count] === "0") count += 1;
  return count;
};

const isqrt = (value: bigint): bigint => {
  if (value < 2n) return value;
  let root = 1n << BigInt((value.toString(2).length >> 1) + 1);
  for (;;) {
    const next = (root + value / root) >> 1n;
    if (next >= root) return root;
    root = next;
  }
};

const roundUnits = (floor: bigint, divisor: bigint, rest: boolean, negative: boolean, mode: Mode): bigint => {
  const whole = floor / divisor;
  const left = floor % divisor;
  const inexact = left !== 0n || rest;
  if (!inexact) return negative ? -whole : whole;
  const away: Record<Mode, boolean> = { down: false, up: true, floor: negative, ceiling: !negative, "half-up": false, "half-even": false };
  const twice = left * 2n;
  const half = twice > divisor || (twice === divisor && rest) ? true : twice < divisor ? false : undefined;
  const up = mode === "half-up" ? (half ?? true) : mode === "half-even" ? (half ?? whole % 2n === 1n) : away[mode];
  const magnitude = up ? whole + 1n : whole;
  return negative ? -magnitude : magnitude;
};

export class Decimal {
  readonly units: bigint;
  readonly scale: number;

  private constructor(units: bigint, scale: number) {
    const zeros = units === 0n ? scale : zerosAtEnd(units, scale);
    this.units = zeros === 0 ? units : units / 10n ** BigInt(zeros);
    this.scale = scale - zeros;
  }

  private static make(units: bigint, scale: number): Decimal {
    return scale >= 0 ? new Decimal(units, scale) : new Decimal(units * 10n ** BigInt(-scale), 0);
  }

  
  static of(text: string): Decimal {
    if (!PLAIN.test(text)) throw new Failure(FITS, `"${text}" is not a plain decimal`);
    return Decimal.number(text);
  }

  
  private static number(text: string): Decimal {
    const [, sign = "", whole = "", fraction = "", power = "0"] = NUMBER.exec(text) ?? [];
    if (Math.abs(Number(power)) > MOST_EXPONENT) throw new Failure(FITS, `${text} has an exponent beyond ${String(MOST_EXPONENT)}`);
    return Decimal.make(BigInt(`${sign}${whole}${fraction}`), fraction.length - Number(power));
  }

  
  static read(value: unknown): Decimal | undefined {
    if (value instanceof Decimal) return value;
    if (typeof value === "number") return Number.isFinite(value) ? Decimal.number(String(value)) : undefined;
    if (typeof value === "string" && PLAIN.test(value)) return Decimal.number(value);
    return undefined;
  }

  
  static json(text: string): unknown {
    const reviver = (_key: string, value: unknown, context?: { source?: string }): unknown =>
      typeof value === "number" && context?.source !== undefined ? Decimal.number(context.source) : value;
    try {
      return JSON.parse(text, reviver as (key: string, value: unknown) => unknown);
    } catch (error) {
      if (error instanceof RangeError) throw new Failure(FITS, "the JSON has too many levels");
      throw error;
    }
  }

  private aligned(other: Decimal): [bigint, bigint, number] {
    if (this.scale === other.scale) return [this.units, other.units, this.scale];
    const scale = Math.max(this.scale, other.scale);
    return [this.units * 10n ** BigInt(scale - this.scale), other.units * 10n ** BigInt(scale - other.scale), scale];
  }

  add(other: Decimal): Decimal {
    const [a, b, scale] = this.aligned(other);
    return new Decimal(a + b, scale);
  }

  negate(): Decimal {
    return new Decimal(-this.units, this.scale);
  }

  multiply(other: Decimal): Decimal {
    return new Decimal(this.units * other.units, this.scale + other.scale);
  }

  
  divide(divisor: Decimal, scale: number, mode: Mode): Decimal {
    if (divisor.units === 0n) throw new Failure(RETURNS, "Decimal.divide: the divisor is 0");
    const numerator = this.units * 10n ** BigInt(scale + divisor.scale);
    const denominator = divisor.units * 10n ** BigInt(this.scale);
    const negative = numerator < 0n !== denominator < 0n && numerator !== 0n;
    const [n, d] = [numerator < 0n ? -numerator : numerator, denominator < 0n ? -denominator : denominator];
    return new Decimal(roundUnits(n, d, false, negative, mode), scale);
  }

  
  pow(exponent: number): Decimal {
    const size = this.units < 0n ? -this.units : this.units;
    const least = (size.toString(2).length - 1) * exponent * Math.log10(2);
    const units = Math.max(least, this.scale * exponent) > MOST_DIGITS ? undefined : size ** BigInt(exponent);
    if (units === undefined || units >= 10n ** BigInt(MOST_DIGITS)) throw new Failure(RETURNS, `Decimal.pow: the power has more than ${String(MOST_DIGITS)} digits`);
    return new Decimal(this.units < 0n && exponent % 2 === 1 ? -units : units, this.scale * exponent);
  }

  
  sqrt(scale: number, mode: Mode): Decimal {
    if (this.units < 0n) throw new Failure(RETURNS, "Decimal.sqrt: the value is negative");
    const work = Math.max(scale + 1, Math.ceil(this.scale / 2));
    const square = this.units * 10n ** BigInt(2 * work - this.scale);
    const root = isqrt(square);
    return new Decimal(roundUnits(root, 10n ** BigInt(work - scale), root * root !== square, false, mode), scale);
  }

  
  scaleOf(): number {
    return this.scale;
  }

  compare(other: Decimal): -1 | 0 | 1 {
    const [a, b] = this.aligned(other);
    return a < b ? -1 : a > b ? 1 : 0;
  }

  equals(other: Decimal): boolean {
    return this.compare(other) === 0;
  }

  
  toString(): string {
    const negative = this.units < 0n;
    const digits = (negative ? -this.units : this.units).toString().padStart(this.scale + 1, "0");
    const point = digits.length - this.scale;
    const text = this.scale === 0 ? digits : `${digits.slice(0, point)}.${digits.slice(point)}`;
    return negative ? `-${text}` : text;
  }

  toFixed(digits: number, mode: Mode): string {
    const [whole = "", fraction = ""] = this.divide(new Decimal(1n, 0), digits, mode).toString().split(".");
    return digits === 0 ? whole : `${whole}.${fraction.padEnd(digits, "0")}`;
  }

  toJSON(): string {
    return this.toString();
  }
}

export const readJson = (text: string): unknown => Decimal.json(text);

export type MessagePart = string | { parameter: string };

export interface Rule {
  urn: string;
  severity: "error" | "warning";
  message: MessagePart[];
}

export interface RuleIssue {
  rule: string;
  path: (string | number)[];
  message: string;
  unwritten?: string;
}

export type Parsed<T> = { ok: true; value: T; warnings: RuleIssue[] } | { ok: false; issues: RuleIssue[]; warnings: RuleIssue[] };

const text = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(text).join(", ");
  if (value instanceof Decimal || typeof value === "string" || typeof value === "boolean") return String(value);
  return JSON.stringify(value);
};

export const fill = (parts: MessagePart[], values: Record<string, unknown>): string =>
  parts.map((part) => (typeof part === "string" ? part : text(values[part.parameter]))).join("");

const SHAPES = {
  decimal: "Must be a decimal",
  string: "Must be a string",
  text: "Must be valid text, with no half of a surrogate pair",
  boolean: "Must be true or false",
  object: "Must be an object",
  list: "Must be a list",
  map: "Must be a map",
  union: "Must be one of its variants",
  key: "Must not use the key constructor, prototype or __proto__",
  deep: `Must have at most ${String(MOST_LEVELS)} levels of lists and objects`,
  cycle: "Must not contain itself",
} as const;

type Shape = keyof typeof SHAPES;

const listed = (names: readonly string[], word: "and" | "or"): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} ${word} ${names.at(-1) ?? ""}`);

const NAMED_SHAPES = {
  objectWith: (keys: string[]) => (keys.length === 0 ? "Must be an object" : `Must be an object with ${keys.length === 1 ? "the key" : "the keys"} ${listed(keys, "and")}`),
  keysOf: (keys: string[]) => `Must not be here, because the object has ${keys.length === 0 ? "no keys" : `only ${listed(keys, "and")}`}`,
  variantOf: ([, ...names]: string[]) => `Must be ${listed(names, "or")}, the name of a variant`,
  objectOf: ([tag = "", ...names]: string[]) => `Must be an object whose ${tag} is ${listed(names, "or")}`,
  jsonOf: (kinds: string[]) => `Must be ${listed(kinds, "or")}`,
} as const;

type NamedShape = keyof typeof NAMED_SHAPES;

const SHAPE = "urn-smith:shape:";
const NAMED = "urn-smith:named-shape:";
const RULE = "urn-smith:rule:";

interface Reported {
  urn: string;
  severity: "error" | "warning";
  message: string;
  unwritten?: string;
}

const reported = new Map<string, Reported>();

const isWarning = (issue: v.BaseIssue<unknown>): boolean => reported.get(issue.expected ?? "")?.severity === "warning";

const tokenOf = (report: Reported): string => {
  const token = `${RULE}${JSON.stringify([report.urn, report.severity, report.message])}`;
  reported.set(token, report);
  return token;
};

const REQUIRED = "urn:urn-smith:core:rule:required-properties";
const DISTINCT = "urn:urn-smith:core:rule:distinct-items";

export const NOT_WRITTEN = "is not written yet";

export const unwrittenIn = (error: unknown): string | undefined => {
  if (!(error instanceof Failure)) return undefined;
  return error.reason === NOT_WRITTEN ? error.operation : error.issues.find((issue) => issue.unwritten !== undefined)?.unwritten;
};

const refusalOf = (check: (input: never) => boolean, input: Record<string, unknown>, token: string): string | undefined => {
  try {
    return check(input as never) ? undefined : token;
  } catch (error) {
    if (!(error instanceof Failure)) throw error;
    const unwritten = unwrittenIn(error);
    const rule = reported.get(token);
    if (unwritten === undefined || rule === undefined) return token;
    const own = `${token}:${unwritten}`;
    reported.set(own, { urn: rule.urn, severity: rule.severity, message: `Cannot be checked, because ${unwritten} ${NOT_WRITTEN}`, unwritten });
    return own;
  }
};

const directCheck = <T>(refused: (value: unknown) => string | undefined): v.RawCheckAction<T> => ({
  ...v.rawCheck<T>(() => undefined),
  "~run"(dataset, config) {
    const refusal = refused(dataset.value);
    if (refusal === undefined) return dataset;
    return v.rawCheck<T>(({ addIssue }) => {
      addIssue({ expected: refusal, message: reported.get(refusal)?.message ?? "" });
    })["~run"](dataset, config);
  },
});

const PARTS = new WeakSet<object>();

const requiredPropertiesCheck = <T>(rule: Rule, check: (input: never) => boolean, properties: string[]): v.RawCheckAction<T> => {
  const tokens = properties.map((name) => [name, tokenOf({ urn: rule.urn, severity: rule.severity, message: fill(rule.message, { properties: [name] }) })] as const);
  const holdsAll = (value: unknown): boolean => {
    try {
      return check({ properties, value } as never);
    } catch {
      return false;
    }
  };
  const each = v.rawCheck<T>(({ dataset, addIssue }) => {
    const value = dataset.value;
    if (jsonType(value) !== "object") return;
    for (const [name, token] of tokens) {
      const refusal = refusalOf(check, { properties: [name], value }, token);
      if (refusal === undefined) continue;
      addIssue({ expected: refusal, message: reported.get(refusal)?.message ?? "", path: [{ type: "object", origin: "value", input: value as Record<string, unknown>, key: name, value: undefined }] });
    }
  });
  const action: v.RawCheckAction<T> = { ...each, "~run": (dataset, config) => (isPlain(dataset.value) && holdsAll(dataset.value) ? dataset : each["~run"](dataset, config)) };
  PARTS.add(action);
  return action;
};

const leastOf = (least: number, most: number, holds: (count: number) => boolean): number => {
  let [low, high] = [least, most];
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (holds(middle)) high = middle;
    else low = middle + 1;
  }
  return low;
};

const distinctItemsCheck = <T>(token: string, check: (input: never) => boolean): v.RawCheckAction<T> => {
  const distinct = (value: unknown[]): boolean => check({ value } as never);
  return v.rawCheck(({ dataset, addIssue }) => {
    const items = dataset.value as unknown[];
    if (distinct(items)) return;
    const end = leastOf(1, items.length, (count) => !distinct(items.slice(0, count)));
    const first = leastOf(0, end, (start) => distinct(items.slice(start, end))) - 1;
    addIssue({
      expected: token,
      message: `${reported.get(token)?.message ?? ""}: this item is also at index ${String(first)}`,
      path: [{ type: "array", origin: "value", input: items, key: end - 1, value: items[end - 1] }],
    });
  });
};

export const ruleCheck = <T>(rule: Rule, check: (input: never) => boolean, values: Record<string, unknown>, place: "value" | "input" | "output" = "value"): v.RawCheckAction<T> => {
  if (rule.urn === REQUIRED && place === "value" && Array.isArray(values["properties"])) return requiredPropertiesCheck(rule, check, values["properties"].map(String));
  const token = tokenOf({ urn: rule.urn, severity: rule.severity, message: fill(rule.message, values) });
  if (rule.urn === DISTINCT && place === "value") return distinctItemsCheck(token, check);
  const inputOf = { value: (value: unknown) => ({ ...values, value }), input: (input: unknown) => ({ ...values, input }), output: (output: unknown) => ({ ...values, output }) }[place];
  return directCheck<T>((value) => refusalOf(check, inputOf(value), token));
};

type Check<T> = v.RawCheckAction<T>;

interface Listed<T> {
  check: Check<T>;
  ofParts: boolean;
}

const partsFirst = <T>(checks: Check<T>[]): Listed<T>[] => {
  const listed = checks.map((check) => ({ check, ofParts: PARTS.has(check) }));
  return [...listed.filter((each) => each.ofParts), ...listed.filter((each) => !each.ofParts)];
};

interface Dataset {
  issues?: readonly v.BaseIssue<unknown>[] | undefined;
}

const errorsIn = ({ issues }: Dataset): number => (issues === undefined ? 0 : issues.filter((issue) => !isWarning(issue)).length);

type Run = v.GenericSchema["~run"];

const direct = <S extends v.GenericSchema>(schema: S, run: Run): S => ({
  ...schema,
  "~standard": { ...schema["~standard"], validate: (value: unknown) => run({ value }, v.getGlobalConfig()) },
  "~run": run,
});

const runChecks = <T>(dataset: Dataset, config: unknown, checks: readonly Listed<T>[]): void => {
  let whole = errorsIn(dataset) === 0;
  let refused = false;
  for (const { check, ofParts } of checks) {
    if (!whole && !ofParts) continue;
    const before = errorsIn(dataset);
    try {
      check["~run"](dataset as never, config as never);
    } catch (error) {
      if (!refused) throw error;
    }
    if (errorsIn(dataset) === before) continue;
    if (ofParts) whole = false;
    else refused = true;
  }
};

interface Structure {
  kind: "value" | "list" | "object" | "union";
  urn?: string;
  groups?: readonly Rules[];
  keys?: v.GenericSchema;
  items?: v.GenericSchema;
  properties?: readonly (readonly [string, v.GenericSchema])[];
  variants?: readonly v.GenericSchema[];
  pick?: (value: Record<string, unknown>) => readonly [v.GenericSchema, unknown] | undefined;
}

const STRUCTURES = new WeakMap<object, Structure | (() => Structure)>();

const structured = <S extends object>(schema: S, structure: Structure | (() => Structure)): S => {
  STRUCTURES.set(schema, structure);
  return schema;
};

const structureOf = (schema: v.GenericSchema): Structure => {
  const known = STRUCTURES.get(schema);
  if (typeof known === "object") return known;
  const { getter } = schema as { getter?: (input: unknown) => v.GenericSchema };
  const structure = known?.() ?? (getter === undefined ? { kind: "value" as const } : structureOf(getter(undefined)));
  STRUCTURES.set(schema, structure);
  return structure;
};

export const checked = <S extends v.GenericSchema>(schema: S, ...listed: Check<v.InferOutput<S>>[]) => {
  const checks = partsFirst(listed);
  const structure = (): Structure => {
    const base = structureOf(schema);
    return checks.length === 0 ? base : { ...base, groups: [...(base.groups ?? []), checks as unknown as Rules] };
  };
  return structured(direct(v.pipe(schema, v.rawCheck<v.InferOutput<S>>(() => undefined)), (dataset, config) => {
    const result = schema["~run"](dataset, config);
    if (checks.length > 0 && (result.issues === undefined || !(config.abortEarly || config.abortPipeEarly))) runChecks(result, config, checks);
    return result;
  }), structure);
};

const shape = (name: Shape): string => `${SHAPE}${name}`;

const namedShape = (name: NamedShape, names: string[]): string => `${NAMED}${JSON.stringify([name, names])}`;

const shapeTold = (token: string): string => {
  if (!token.startsWith(NAMED)) return SHAPES[token.slice(SHAPE.length) as Shape] ?? SHAPES.union;
  const [name, names] = JSON.parse(token.slice(NAMED.length)) as [NamedShape, string[]];
  return NAMED_SHAPES[name](names);
};

type JsonType = "boolean" | "number" | "string" | "object" | "array";

const isPlain = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) return false;
  const parent: unknown = Object.getPrototypeOf(value);
  return parent === null || Object.getPrototypeOf(parent) === null;
};

const present = (record: Record<string, unknown>): Record<string, unknown> => {
  for (const key in record) if (record[key] === undefined) return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined));
  return record;
};

const record = (token: string) => {
  const plain = v.custom<Record<string, unknown>>((input) => jsonType(input) === "object", token);
  return direct(v.pipe(plain, v.transform(present)), (dataset, config) => {
    const result = plain["~run"](dataset, config);
    if (result.typed) result.value = present(result.value);
    return result;
  });
};

export const jsonType = (value: unknown): JsonType | undefined => {
  if (value instanceof Decimal || typeof value === "number") return "number";
  if (typeof value === "string" || typeof value === "boolean") return typeof value as JsonType;
  if (Array.isArray(value)) return "array";
  return isPlain(value) ? "object" : undefined;
};

const readDecimal = v.pipe(
  v.custom<Decimal | number | string>((input) => Decimal.read(input) !== undefined, shape("decimal")),
  v.transform((input) => Decimal.read(input) as Decimal),
);
const anyDecimal = checked(readDecimal);
const HALF = /\p{Surrogate}/u;
const anyString = checked(
  v.pipe(
    v.string(shape("string")),
    v.check((input) => !HALF.test(input), shape("text")),
  ),
);
const anyBoolean = checked(v.boolean(shape("boolean")));

export const decimal = (...checks: Check<Decimal>[]) => (checks.length === 0 ? anyDecimal : checked(readDecimal, ...checks));

export const string = (...checks: Check<string>[]) => (checks.length === 0 ? anyString : checked(anyString, ...checks));

export const boolean = (...checks: Check<boolean>[]) => (checks.length === 0 ? anyBoolean : checked(anyBoolean, ...checks));

export const list = <S extends v.GenericSchema>(item: S, ...checks: Check<v.InferOutput<S>[]>[]) => checked(structured(v.array(item, shape("list")), { kind: "list", items: item }), ...checks);

const OBJECT_KEYS = ["constructor", "prototype", "__proto__"];

const freeKeys = (key: v.GenericSchema<unknown, string>) =>
  v.rawCheck<Record<string, unknown>>(({ dataset, addIssue }) => {
    if (!dataset.typed) return;
    for (const name of Object.keys(Object(dataset.value)).filter((each) => OBJECT_KEYS.includes(each))) {
      const refused = (v.safeParse(key, name).issues ?? []).filter((issue) => !isWarning(issue));
      for (const { expected, message } of refused.length > 0 ? refused : [{ expected: "", message: shape("key") }]) addIssue({ expected: expected ?? "", message, path: [{ type: "object", origin: refused.length > 0 ? "key" : "value", input: dataset.value, key: name, value: dataset.value[name] }] });
    }
  });

export const map = <K extends v.GenericSchema<unknown, string>, S extends v.GenericSchema>(key: K, value: S, ...checks: Check<Record<v.InferOutput<K>, v.InferOutput<S>>>[]) => {
  const base = v.pipe(record(shape("map")), freeKeys(key), v.record(key as unknown as v.GenericSchema<string, v.InferOutput<K>>, value, shape("map")));
  structured(base, { kind: "object", keys: key, items: value });
  return checked(base, ...(checks as unknown as Check<v.InferOutput<typeof base>>[]));
};

type Optional<E extends v.ObjectEntries> = { [K in keyof E]: v.ExactOptionalSchema<E[K], undefined> };

const optional = <E extends v.ObjectEntries>(entries: E): Optional<E> =>
  Object.fromEntries(Object.entries(entries).map(([key, schema]) => [key, v.exactOptional(schema)])) as Optional<E>;

export const object = <E extends v.ObjectEntries>(entries: E) => {
  const keys = Object.keys(entries);
  const plain = record(namedShape("objectWith", keys));
  const strict = v.strictObject(optional(entries), namedShape("keysOf", keys));
  const schema = direct(v.pipe(plain, strict), (dataset, config) => {
    const result = plain["~run"](dataset, config);
    return result.typed ? strict["~run"](result as never, config) : result;
  });
  return structured(schema, { kind: "object", properties: Object.entries(entries) as unknown as [string, v.GenericSchema][] });
};

const noVariant = (name: NamedShape, names: string[]) => v.custom<never>(() => false, namedShape(name, names));

export const unionByJsonType = <V extends Partial<Record<JsonType, v.GenericSchema>>>(variants: V) => {
  const schema = v.lazy((input: unknown) => variants[jsonType(input) as JsonType] ?? noVariant("jsonOf", Object.keys(variants).map((type) => `${/^[aeiou]/u.test(type) ? "an" : "a"} ${type}`)));
  const pick = (value: unknown): [v.GenericSchema, unknown] | undefined => {
    const variant = variants[jsonType(value) as JsonType];
    return variant === undefined ? undefined : [variant, value];
  };
  return structured(schema, { kind: "union", variants: Object.values(variants), pick }) as v.GenericSchema<unknown, v.InferOutput<Extract<V[keyof V], v.GenericSchema>>>;
};

type Json = "boolean" | "decimal" | "string" | "object" | "array";

const JSON_VALUES: Record<Json, v.GenericSchema> = {
  boolean: boolean(),
  decimal: decimal(),
  string: string(),
  object: map(string(), v.lazy(() => ANY_JSON)),
  array: list(v.lazy(() => ANY_JSON)),
};

export const json = (...kinds: Json[]): v.GenericSchema => {
  const { decimal: number, ...rest } = kinds.length === 0 ? JSON_VALUES : (Object.fromEntries(kinds.map((kind) => [kind, JSON_VALUES[kind]])) as Partial<typeof JSON_VALUES>);
  return unionByJsonType({ ...rest, ...(number === undefined ? {} : { number }) });
};

const ANY_JSON = json();

type Tagged<T extends string, V extends Record<string, v.GenericSchema>> = { [N in keyof V]: { [P in T]: N } & v.InferOutput<V[N]> }[keyof V];

export const unionByTag = <T extends string, V extends Record<string, v.GenericSchema>>(tag: T, variants: V): v.GenericSchema<unknown, Tagged<T, V>> => {
  const base = v.unknown();
  const names = [tag, ...Object.keys(variants)];
  const variantOf = (name: unknown): v.GenericSchema | undefined => (typeof name === "string" && Object.hasOwn(variants, name) ? variants[name] : undefined);
  const restOf = (record: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(Object.entries(record).filter(([key]) => key !== tag));
  const pick = (value: Record<string, unknown>): [v.GenericSchema, unknown] | undefined => {
    const variant = variantOf(value[tag]);
    return variant === undefined ? undefined : [variant, restOf(value)];
  };
  const schema = {
    ...base,
    "~run"(dataset: v.UnknownDataset, config: v.Config<v.BaseIssue<unknown>>) {
      const input = dataset.value;
      const record = jsonType(input) === "object" ? (input as Record<string, unknown>) : undefined;
      const name = record?.[tag];
      const variant = variantOf(name);
      if (record === undefined || variant === undefined) {
        const missed = noVariant(record === undefined ? "objectOf" : "variantOf", names)["~run"]({ value: name }, config);
        const issues = (missed.issues ?? []).map((issue) => (record === undefined ? issue : { ...issue, path: [{ type: "object", origin: "value", input: record, key: tag, value: name }] }));
        return { typed: false, value: input, issues };
      }
      const inner = variant["~run"]({ value: restOf(record) }, config);
      return { ...inner, value: { [tag]: name, ...(inner.value as object) } };
    },
  } as unknown as v.GenericSchema<unknown, Tagged<T, V>>;
  return structured(schema, { kind: "union", variants: Object.values(variants), pick });
};

export const define = <T>(urn: string, base: v.GenericSchema, ...checks: v.GenericValidation[]): v.GenericSchema<unknown, T> => {
  const schema = checked(base, ...(checks as unknown as Check<unknown>[]));
  const run: Run = (dataset, config) => {
    const result = schema["~run"](dataset, config);
    return result.issues === undefined || errorsIn(result) === 0 ? result : { ...result, typed: false };
  };
  return structured(direct(v.pipe(schema, v.brand(urn)), run), () => ({ ...structureOf(schema), urn })) as unknown as v.GenericSchema<unknown, T>;
};

const issueOf = (issue: v.BaseIssue<unknown>): RuleIssue => {
  const last = issue.path?.at(-1);
  const found = partIssueOf(issue);
  return last?.origin === "key" && issue.expected !== "never" ? { ...found, message: `Key ${JSON.stringify(last.key)}: ${found.message}` } : found;
};

const partIssueOf = (issue: v.BaseIssue<unknown>): RuleIssue => {
  const path = (issue.path ?? []).map((item) => item.key as string | number);
  const rule = reported.get(issue.expected ?? "");
  if (rule !== undefined) return { rule: rule.urn, path, message: issue.message, ...(rule.unwritten === undefined ? {} : { unwritten: rule.unwritten }) };
  return { rule: issue.expected === "never" ? "urn:urn-smith:core:rule:known-key" : "urn:urn-smith:core:rule:value-fits-type", path, message: shapeTold(issue.message) };
};

const parsed = <S extends v.GenericSchema>(schema: S, input: unknown): Parsed<v.InferOutput<S>> => {
  const dataset = schema["~run"]({ value: input }, v.getGlobalConfig({ abortEarly: false, abortPipeEarly: false }));
  const all = dataset.issues ?? [];
  const warnings = all.filter(isWarning).map(issueOf);
  const issues = all.filter((issue) => !isWarning(issue)).map(issueOf);
  return issues.length === 0 ? { ok: true, value: dataset.value as v.InferOutput<S>, warnings } : { ok: false, issues, warnings };
};

export const cycleIn = (value: unknown, path: (string | number)[] = [], above = new Set<unknown>(), clear = new Set<unknown>()): (string | number)[] | undefined => {
  if (typeof value !== "object" || value === null || clear.has(value)) return undefined;
  if (above.has(value)) return path;
  above.add(value);
  for (const [key, item] of Array.isArray(value) ? value.entries() : Object.entries(value)) {
    const found = cycleIn(item, [...path, key], above, clear);
    if (found !== undefined) return found;
  }
  above.delete(value);
  clear.add(value);
  return undefined;
};

const deepIn = (value: unknown, left = MOST_LEVELS): (string | number)[] | undefined => {
  const type = jsonType(value);
  if (type !== "object" && type !== "array") return undefined;
  if (left === 0) return [];
  for (const [key, item] of Array.isArray(value) ? value.entries() : Object.entries(value as object)) {
    const found = deepIn(item, left - 1);
    if (found !== undefined) return [key, ...found];
  }
  return undefined;
};

const isDeep = (value: unknown, left = MOST_LEVELS): boolean => {
  if (typeof value !== "object" || value === null || value instanceof Decimal) return false;
  if (left === 0) return true;
  if (Array.isArray(value)) return value.some((item) => isDeep(item, left - 1));
  for (const key in value) if (isDeep((value as Record<string, unknown>)[key], left - 1)) return true;
  return false;
};

const refusedAt = (path: (string | number)[], shape: Shape): { ok: false; issues: RuleIssue[]; warnings: RuleIssue[] } => {
  return { ok: false, issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path, message: SHAPES[shape] }], warnings: [] };
};

const cycleOf = (value: unknown): (string | number)[] | undefined => {
  try {
    return cycleIn(value);
  } catch {
    return undefined;
  }
};

const endless = (value: unknown): ReturnType<typeof refusedAt> | undefined => {
  const deep = deepIn(value);
  if (deep === undefined) return undefined;
  const cycle = cycleOf(value);
  return cycle === undefined ? refusedAt(deep, "deep") : refusedAt(cycle, "cycle");
};

export const parse = <S extends v.GenericSchema>(schema: S, input: unknown): Parsed<v.InferOutput<S>> => {
  try {
    const result = parsed(schema, input);
    return (result.ok && isDeep(input) ? endless(input) : undefined) ?? result;
  } catch (error) {
    const refused = error instanceof Failure ? undefined : endless(input);
    if (refused === undefined) throw error;
    return refused;
  }
};

export const parseOrFail = <T>(schema: v.GenericSchema<unknown, T>, value: unknown, operation: string): T => {
  const result = parse(schema, value);
  if (!result.ok) throw new Failure(operation, result.issues[0]?.message ?? "", result.issues);
  return result.value;
};

export const frozen = <T>(value: T): T => {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const item of Object.values(value)) frozen(item);
  return value;
};

export type Rules = readonly Listed<never>[];

export const rules = (...checks: Check<never>[]): Rules => partsFirst(checks);

const NONE: readonly RuleIssue[] = [];

const refusedBy = (groups: readonly Rules[], value: unknown): readonly RuleIssue[] => {
  const dataset: Dataset & { typed: true; value: unknown } = { typed: true, value };
  for (const group of groups) {
    runChecks(dataset, v.getGlobalConfig(), group);
    if (errorsIn(dataset) > 0) return (dataset.issues ?? []).filter((issue) => !isWarning(issue)).map(issueOf);
  }
  return NONE;
};

const keepOrFail = <T>(value: T, operation: string, issues: readonly RuleIssue[]): T => {
  if (issues.length > 0) throw new Failure(operation, issues[0]?.message ?? "", [...issues]);
  return value;
};

export const checkOrFail = <T>(value: T, operation: string, ...checks: v.GenericValidation[]): T => keepOrFail(value, operation, refusedBy([rules(...(checks as unknown as Check<never>[]))], value));

const withoutParts = (groups: readonly Rules[]): readonly Rules[] => groups.map((group) => group.filter(({ ofParts }) => !ofParts)).filter((group) => group.length > 0);

const keysOf = ({ keys }: Structure): v.GenericSchema | undefined => (keys === undefined || structureOf(keys).groups === undefined ? undefined : keys);

const partsOf = ({ items, properties = [], variants = [] }: Structure): v.GenericSchema[] => [...(items === undefined ? [] : [items]), ...properties.map(([, schema]) => schema), ...variants];

const holdsRules = (schema: v.GenericSchema, seen = new Map<unknown, Structure>()): boolean => {
  const structure = structureOf(schema);
  const { kind, urn, groups = [] } = structure;
  const before = seen.get(urn ?? structure);
  if (before !== undefined) return before !== structure;
  seen.set(urn ?? structure, structure);
  if (kind === "value") return false;
  if (kind !== "list" && withoutParts(groups).length > 0) return true;
  return keysOf(structure) !== undefined || partsOf(structure).some((part) => holdsRules(part, seen));
};

interface Kept {
  groups: readonly Rules[];
  ownGroups: readonly Rules[];
  keys: v.GenericSchema | undefined;
  items: v.GenericSchema | undefined;
  properties: readonly (readonly [string, v.GenericSchema])[];
  pick: Structure["pick"];
}

const KEPT = new WeakMap<object, Kept>();

const keptOf = (schema: v.GenericSchema): Kept => {
  const known = KEPT.get(schema);
  if (known !== undefined) return known;
  const structure = structureOf(schema);
  const { kind, groups = [], items, properties = [], variants = [], pick } = structure;
  const own = kind === "object" || kind === "union" ? groups : [];
  const keys = keysOf(structure);
  const kept: Kept = {
    groups: own,
    ownGroups: withoutParts(own),
    keys: keys === undefined ? undefined : v.record(keys as v.GenericSchema<string, string>, v.unknown()),
    items: items !== undefined && holdsRules(items) ? items : undefined,
    properties: properties.filter(([, property]) => holdsRules(property)),
    pick: variants.some((variant) => holdsRules(variant)) ? pick : undefined,
  };
  KEPT.set(schema, kept);
  return kept;
};

const refusalsAt = (key: string | number, schema: v.GenericSchema, value: unknown): readonly RuleIssue[] => {
  const issues = refusalsIn(schema, value);
  return issues.length === 0 ? NONE : issues.map((issue) => ({ ...issue, path: [key, ...issue.path] }));
};

const partRefusals = ({ keys, items, properties, pick }: Kept, value: object): readonly RuleIssue[] => {
  let found = NONE;
  const add = (issues: readonly RuleIssue[]): void => {
    if (issues.length > 0) found = [...found, ...issues];
  };
  for (const [name, property] of properties) add(refusalsAt(name, property, (value as Record<string, unknown>)[name]));
  if (items !== undefined && Array.isArray(value)) for (let index = 0; index < value.length; index += 1) add(refusalsAt(index, items, value[index]));
  else if (items !== undefined) for (const [name, item] of Object.entries(value)) add(refusalsAt(name, items, item));
  if (keys !== undefined) add((keys["~run"]({ value }, v.getGlobalConfig()).issues ?? []).filter((issue) => !isWarning(issue)).map(issueOf));
  const picked = pick?.(value as Record<string, unknown>);
  if (picked !== undefined) add(refusalsIn(...picked));
  return found;
};

const refusalsIn = (schema: v.GenericSchema, value: unknown, whole = false): readonly RuleIssue[] => {
  if (typeof value !== "object" || value === null) return NONE;
  const kept = keptOf(schema);
  const found = partRefusals(kept, value);
  return found.length > 0 ? found : refusedBy(whole ? kept.groups : kept.ownGroups, value);
};

let fullChecks = false;

export const setFullChecks = (on: boolean): void => {
  fullChecks = on;
};

export const received = <T>(schema: v.GenericSchema<unknown, T>, value: unknown, operation: string): T =>
  fullChecks ? frozen(parseOrFail(schema, value, operation)) : keepOrFail(value as T, operation, refusalsIn(schema, value, true));

export const returned = <T>(schema: v.GenericSchema<unknown, T>, value: unknown, operation: string, checks: () => v.GenericValidation[] = () => []): T =>
  fullChecks ? checkOrFail(parseOrFail(schema, value, operation), operation, ...checks()) : (value as T);

export interface StateRule {
  operation: string;
  lifecycle: string;
  property: string;
}

const lastName = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

const unlisted = ({ property }: StateRule, message: string): RuleIssue => ({ rule: LISTED_TRANSITION, path: [property], message });

const refuseUnlisted = <T>(value: T, { operation }: StateRule, issue: RuleIssue | undefined): T => {
  if (issue !== undefined) throw new Failure(operation, issue.message, [issue]);
  return value;
};

export const firstStateIssue = (value: unknown, rule: StateRule & { initial: readonly string[] }): RuleIssue | undefined => {
  const state = String(valueOf(value, rule.property));
  if (rule.initial.includes(state)) return undefined;
  const states = listed(rule.initial, "or");
  return unlisted(rule, `Must not start in ${state}, because the lifecycle ${lastName(rule.lifecycle)} starts in ${states}`);
};

export const nextStateIssue = (value: unknown, before: unknown, rule: StateRule & { transitions: readonly { from: readonly string[]; to: readonly string[] }[] }): RuleIssue | undefined => {
  const { transitions } = rule;
  const from = String(valueOf(before, rule.property));
  const to = String(valueOf(value, rule.property));
  const next = transitions.find((transition) => transition.from.includes(from))?.to;
  if (transitions.length === 0 ? from === to : next?.includes(to) === true) return undefined;
  const [lifecycle, operation] = [lastName(rule.lifecycle), lastName(rule.operation)];
  const start = `Must not lead from ${from} to ${to}, because the lifecycle ${lifecycle} lists`;
  if (transitions.length === 0) return unlisted(rule, `${start} no transition of ${operation}`);
  const message = `${start} only ${transitions.map((each) => `${listed(each.from, "or")} to ${listed(each.to, "or")}`).join(", and ")}`;
  return unlisted(rule, message);
};

const statesIn = (value: unknown, property: string): string[] => {
  if (Array.isArray(value)) return value.flatMap((item) => statesIn(item, property));
  if (jsonType(value) !== "object") return [];
  const own = valueOf(value, property);
  return [...(typeof own === "string" ? [own] : []), ...Object.values(value as object).flatMap((item) => statesIn(item, property))];
};

export const someStateIssue = (value: unknown, input: unknown, rule: StateRule & { initial: readonly string[]; transitions: readonly { from: readonly string[]; to: readonly string[] }[] }): RuleIssue | undefined => {
  const state = String(valueOf(value, rule.property));
  const held = statesIn(input, rule.property);
  if (rule.initial.includes(state) || held.includes(state) || rule.transitions.some(({ from, to }) => to.includes(state) && from.some((each) => held.includes(each)))) return undefined;
  const states = listed(rule.initial, "or");
  return unlisted(rule, `Must not start in ${state}, because the lifecycle ${lastName(rule.lifecycle)} starts in ${states}, and no value in the input leads to ${state}`);
};

export const someStateOrFail = <T>(value: T, input: unknown, rule: Parameters<typeof someStateIssue>[2]): T => refuseUnlisted(value, rule, someStateIssue(value, input, rule));

export const firstStateOrFail = <T>(value: T, rule: Parameters<typeof firstStateIssue>[1]): T => refuseUnlisted(value, rule, firstStateIssue(value, rule));

export const nextStateOrFail = <T>(value: T, before: unknown, rule: Parameters<typeof nextStateIssue>[2]): T => refuseUnlisted(value, rule, nextStateIssue(value, before, rule));

export const isRecord = (value: unknown): value is Record<string, unknown> => jsonType(value) === "object";

export const valueOf = (record: unknown, key: string): unknown => (jsonType(record) === "object" && Object.hasOwn(record as object, key) ? (record as Record<string, unknown>)[key] : undefined);
