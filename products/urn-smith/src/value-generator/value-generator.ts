import { partName } from "../emit/typescript/names.ts";
import { tick, timed } from "./budget.ts";
import { LONG, matchesOf } from "./regex.ts";
import { fewOfFormat, manyOfFormat, missOfFormat, randomOfFormat } from "./formats.ts";
import { between, pick, type Random } from "./random.ts";
export { type Random, seeded } from "./random.ts";
import { changedText, randomFree, randomMatch } from "./random-text.ts";
import { hasFormat } from "./second-formats.ts";
import { regexOf } from "./second-pattern.ts";
import { readPattern } from "../contracts/i-regexp.ts";
import type { DefinitionModel, DomainModel, RuleUseModel, TypeKind, TypeModel, ValueModel } from "../model/model.ts";

export interface Edge {
  rule: string;
  path: (string | number)[];
  accepted: ValueModel;
  refused?: ValueModel;
}

export type Checker = (type: TypeModel, value: ValueModel) => { rule: string; path: (string | number)[] }[] | undefined;

type Models = Map<string, DomainModel>;
type Path = (string | number)[];

const RULE = "urn:urn-smith:core:rule:";
const KNOWN = new Set(
  ["one-of-choices", "at-least-bound", "more-than-bound", "at-most-bound", "less-than-bound", "at-most-fraction-digits", "multiple-of-factor", "at-least-characters", "at-most-characters", "matches-pattern", "standard-format", "at-least-items", "at-most-items", "distinct-items", "at-least-entries", "at-most-entries", "required-properties"].map(
    (name) => `${RULE}${name}`,
  ),
);
const DEPTH = 8;

interface Typed {
  type: TypeModel;
  env: Record<string, Typed>;
}

type Shape =
  | { kind: "boolean" | "decimal" | "string" }
  | { properties: [string, Typed, boolean][] }
  | { items: Typed }
  | { keys: Typed; values: Typed }
  | { variants: [string, Typed][]; tag: string };

interface Node {
  shape: Shape;
  rules: RuleUseModel[];
  source: Typed;
}

interface Ctx {
  models: Models;
  checker: Checker | undefined;
  memo: Map<string, unknown>;
}

const remembered = <T>(ctx: Ctx, key: string, make: () => T): T => {
  tick();
  if (ctx.memo.has(key)) return ctx.memo.get(key) as T;
  const made = make();
  ctx.memo.set(key, made);
  return made;
};

const CORE = "urn:urn-smith:core:";

const inType = <T>({ type }: Typed, make: () => T): T => ("ref" in type && !type.ref.startsWith(CORE) ? timed(type.ref, make) : make());

type Patch = [string, ValueModel | undefined][];

const POOL = 8;
const SEARCH = 1500;
const FAR = [10n, 100n, 1000n, 1_000_000n];

interface Dec {
  units: bigint;
  scale: number;
}

const dec = (text: string): Dec => {
  const [whole = "", fraction = ""] = text.split(".");
  return { units: BigInt(`${whole}${fraction}`), scale: fraction.length };
};

const at = (value: Dec, scale: number): bigint => value.units * 10n ** BigInt(scale - value.scale);

const same = (left: Dec, right: Dec): [bigint, bigint, number] => {
  const scale = Math.max(left.scale, right.scale);
  return [at(left, scale), at(right, scale), scale];
};

const add = (left: Dec, right: Dec): Dec => {
  const [a, b, scale] = same(left, right);
  return { units: a + b, scale };
};

const minus = (left: Dec, right: Dec): Dec => add(left, { units: -right.units, scale: right.scale });

const compare = (left: Dec, right: Dec): number => {
  const [a, b] = same(left, right);
  return a < b ? -1 : a > b ? 1 : 0;
};

const unit = (scale: number): Dec => ({ units: 1n, scale });

const plain = (value: Dec): Dec => {
  let { units, scale } = value;
  while (scale > 0 && units % 10n === 0n) [units, scale] = [units / 10n, scale - 1];
  return units === 0n ? { units, scale: 0 } : { units, scale };
};

const digitsOf = (value: Dec): number => plain(value).scale;

const text = (value: Dec): string => {
  const { units, scale } = plain(value);
  const sign = units < 0n ? "-" : "";
  const digits = (units < 0n ? -units : units).toString().padStart(scale + 1, "0");
  return scale === 0 ? `${sign}${digits}` : `${sign}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
};

const floorDiv = (a: bigint, b: bigint): bigint => (a % b !== 0n && a < 0n !== b < 0n ? a / b - 1n : a / b);

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));

const lcm = (left: Dec, right: Dec): Dec => {
  const [a, b, scale] = same(left, right);
  return { units: (a / gcd(a, b)) * b, scale };
};

const isMultiple = (value: Dec, factor: Dec): boolean => {
  const [a, b] = same(value, factor);
  return a % b === 0n;
};

const floorTo = (value: Dec, step: Dec): Dec => {
  const [a, b, scale] = same(value, step);
  return { units: floorDiv(a, b) * b, scale };
};

const ceilTo = (value: Dec, step: Dec): Dec => {
  const floor = floorTo(value, step);
  return compare(floor, value) === 0 ? floor : add(floor, step);
};

const decimalOf = (value: ValueModel | undefined): Dec | undefined => (value !== undefined && "decimal" in value ? dec(value.decimal) : undefined);

const countOf = (value: ValueModel | undefined): number | undefined => {
  const found = decimalOf(value);
  return found === undefined ? undefined : Number(at(found, 0));
};

const listOf = (value: ValueModel | undefined): ValueModel[] => (value !== undefined && "list" in value ? value.list : []);

const lookup = (ctx: Ctx, urn: string): DefinitionModel | undefined => {
  const part = partName(urn);
  return ctx.models.get(part.contract)?.definitions[part.name];
};

const shapeOf = (definition: DefinitionModel, env: Record<string, Typed>): Shape | undefined => {
  const typed = (type: TypeModel): Typed => ({ type, env });
  if (definition.properties !== undefined) return { properties: Object.entries(definition.properties).map(([name, property]) => [name, typed(property.type), property.required]) };
  if (definition.items !== undefined) return { items: typed(definition.items) };
  if (definition.values !== undefined) return { keys: typed(definition.keys ?? { kind: "string" }), values: typed(definition.values) };
  if (definition.variants !== undefined && definition.tag !== undefined) return { variants: Object.entries(definition.variants).map(([name, variant]) => [name, typed(variant.type)]), tag: definition.tag };
  return definition.kind === "boolean" || definition.kind === "decimal" || definition.kind === "string" ? { kind: definition.kind } : undefined;
};

const resolve = (ctx: Ctx, typed: Typed): Node | undefined => remembered(ctx, `resolve ${JSON.stringify(typed)}`, () => resolveFresh(ctx, typed));

const resolveFresh = (ctx: Ctx, typed: Typed): Node | undefined => {
  const found = resolveShape(ctx, typed);
  return found === undefined ? undefined : { ...found, source: "parameter" in typed.type ? found.source : typed };
};

const resolveShape = (ctx: Ctx, { type, env }: Typed): Node | undefined => {
  const here = { type, env };
  if ("kind" in type) return { shape: { kind: type.kind }, rules: [], source: here };
  if ("parameter" in type) {
    const given = env[type.parameter];
    return given === undefined ? undefined : resolve(ctx, given);
  }
  if (!("ref" in type)) return undefined;
  const definition = lookup(ctx, type.ref);
  if (definition === undefined) return undefined;
  const inner = Object.fromEntries(Object.entries(type.arguments).map(([name, argument]) => [name, { type: argument, env }]));
  if (definition.narrows !== undefined) {
    const narrowed = resolve(ctx, { type: definition.narrows, env: inner });
    return narrowed === undefined ? undefined : { shape: narrowed.shape, rules: [...narrowed.rules, ...definition.rules], source: here };
  }
  const shape = shapeOf(definition, inner);
  return shape === undefined ? undefined : { shape, rules: definition.rules, source: here };
};

const uses = (node: Node, name: string): RuleUseModel[] => node.rules.filter((use) => use.rule === `${RULE}${name}`);

const counted = (node: Node, name: string, pick: (counts: number[]) => number): number | undefined => {
  const counts = uses(node, name).flatMap((use) => countOf(use.arguments["count"]) ?? []);
  return counts.length === 0 ? undefined : pick(counts);
};

const fewest = (node: Node, name: string): number => counted(node, name, (counts) => Math.max(...counts)) ?? 0;

const most = (node: Node, name: string): number => counted(node, name, (counts) => Math.min(...counts)) ?? Number.POSITIVE_INFINITY;

const choicesOf = (node: Node): ValueModel[][] => uses(node, "one-of-choices").map((use) => listOf(use.arguments["choices"]));

const sameValue = (left: ValueModel, right: ValueModel): boolean => {
  if ("decimal" in left) return "decimal" in right && compare(dec(left.decimal), dec(right.decimal)) === 0;
  if ("list" in left) return "list" in right && left.list.length === right.list.length && left.list.every((item, index) => sameValue(item, right.list[index] as ValueModel));
  if ("map" in left) {
    if (!("map" in right)) return false;
    const keys = Object.keys(left.map);
    return keys.length === Object.keys(right.map).length && keys.every((key) => key in right.map && sameValue(left.map[key] as ValueModel, right.map[key] as ValueModel));
  }
  if ("string" in left) return "string" in right && left.string === right.string;
  return "boolean" in right && left.boolean === right.boolean;
};

const inChoices = (node: Node, value: ValueModel): boolean => choicesOf(node).every((choices) => choices.some((choice) => sameValue(choice, value)));

const ownRules = (node: Node): RuleUseModel[] => node.rules.filter((use) => !KNOWN.has(use.rule));

const closed = ({ type, env }: Typed): TypeModel => {
  if ("parameter" in type) {
    const given = env[type.parameter];
    return given === undefined ? type : closed(given);
  }
  return "ref" in type ? { ref: type.ref, arguments: Object.fromEntries(Object.entries(type.arguments).map(([name, argument]) => [name, closed({ type: argument, env })])) } : type;
};

const LARGE = 500;

const partsOf = (value: ValueModel): ValueModel[] => ("list" in value ? value.list : "map" in value ? Object.values(value.map) : []);

const sizeOf = (value: ValueModel, most: number): number => {
  let size = 1;
  for (const part of partsOf(value)) {
    if (size > most) return size;
    size += sizeOf(part, most - size);
  }
  return size;
};

const largestIn = (ctx: Ctx, typed: Typed, value: ValueModel): Typed => {
  const shape = resolve(ctx, typed)?.shape;
  if (shape === undefined || !("properties" in shape) || !("map" in value)) return typed;
  const found = shape.properties.find(([name]) => value.map[name] !== undefined && sizeOf(value.map[name], LARGE) > LARGE);
  return found === undefined ? typed : largestIn(ctx, found[1], value.map[found[0]] as ValueModel);
};

const issuesOf = (ctx: Ctx, node: Node, value: ValueModel): { rule: string; path: Path }[] | undefined =>
  remembered(ctx, `issues ${JSON.stringify(closed(node.source))} ${JSON.stringify(value)}`, () => {
    try {
      return inType(largestIn(ctx, node.source, value), () => ctx.checker?.(closed(node.source), value));
    } catch {
      return undefined;
    }
  });

const accepts = (ctx: Ctx, node: Node, value: ValueModel): boolean => issuesOf(ctx, node, value)?.length === 0;

const samePath = (left: Path, right: Path): boolean => left.length === right.length && left.every((step, index) => step === right[index]);

const refusesAt = (ctx: Ctx, node: Node, value: ValueModel, rule: string, path: Path): "only" | "also" | undefined => {
  const issues = issuesOf(ctx, node, value) ?? [];
  if (!issues.some((issue) => issue.rule === rule && samePath(issue.path, path))) return undefined;
  return issues.every((issue) => issue.rule === rule) ? "only" : "also";
};

const identityOf = (value: ValueModel): string => {
  if ("decimal" in value) return text(dec(value.decimal));
  if ("list" in value) return `[${value.list.map(identityOf).join(",")}]`;
  if ("map" in value) return `{${Object.keys(value.map).sort().map((name) => `${JSON.stringify(name)}:${identityOf(value.map[name] as ValueModel)}`).join(",")}}`;
  return "string" in value ? JSON.stringify(value.string) : String(value.boolean);
};

const unique = (values: ValueModel[]): ValueModel[] => {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = identityOf(value);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

interface Bound {
  rule: string;
  bound: Dec;
}

const boundsOf = (node: Node, name: string): Bound[] => uses(node, name).flatMap((use) => {
  const bound = decimalOf(use.arguments["bound"]);
  return bound === undefined ? [] : [{ rule: use.rule, bound }];
});

const stepOf = (node: Node): Dec => {
  const factors = uses(node, "multiple-of-factor").flatMap((use) => decimalOf(use.arguments["factor"]) ?? []);
  const scales = uses(node, "at-most-fraction-digits").flatMap((use) => countOf(use.arguments["digits"]) ?? []);
  const scale = scales.length === 0 ? undefined : unit(Math.min(...scales));
  if (factors.length > 0) return [...factors, ...(scale === undefined ? [] : [scale])].reduce(lcm);
  if (scale !== undefined) return scale;
  const bounds = ["at-least-bound", "more-than-bound", "at-most-bound", "less-than-bound"].flatMap((name) => boundsOf(node, name).map(({ bound }) => bound));
  const choices = choicesOf(node).flat().flatMap((choice) => decimalOf(choice) ?? []);
  return unit(Math.max(0, ...[...bounds, ...choices].map(digitsOf)));
};

const decimalHolds = (node: Node, value: Dec, except?: string): boolean =>
  node.rules.every((use) => {
    if (use.rule === except) return true;
    const bound = decimalOf(use.arguments["bound"]);
    switch (use.rule) {
      case `${RULE}at-least-bound`:
        return bound !== undefined && compare(value, bound) >= 0;
      case `${RULE}more-than-bound`:
        return bound !== undefined && compare(value, bound) > 0;
      case `${RULE}at-most-bound`:
        return bound !== undefined && compare(value, bound) <= 0;
      case `${RULE}less-than-bound`:
        return bound !== undefined && compare(value, bound) < 0;
      case `${RULE}at-most-fraction-digits`:
        return digitsOf(value) <= (countOf(use.arguments["digits"]) ?? 0);
      case `${RULE}multiple-of-factor`: {
        const factor = decimalOf(use.arguments["factor"]);
        return factor !== undefined && isMultiple(value, factor);
      }
      case `${RULE}one-of-choices`:
        return listOf(use.arguments["choices"]).some((choice) => sameValue(choice, { decimal: text(value) }));
      default:
        return !KNOWN.has(use.rule);
    }
  });

const decimalSample = (node: Node): Dec | undefined => {
  const step = stepOf(node);
  const choices = choicesOf(node).flat().flatMap((choice) => decimalOf(choice) ?? []);
  const lows = [...boundsOf(node, "at-least-bound"), ...boundsOf(node, "more-than-bound")].map(({ bound }) => ceilTo(bound, step));
  const highs = [...boundsOf(node, "at-most-bound"), ...boundsOf(node, "less-than-bound")].map(({ bound }) => floorTo(bound, step));
  const candidates = [...choices, { units: 0n, scale: 0 }, ...lows, ...lows.map((low) => add(low, step)), ...highs, ...highs.map((high) => minus(high, step))];
  return candidates.find((candidate) => decimalHolds(node, candidate));
};

const decimalValues = (node: Node, count: number): Dec[] | undefined => {
  const start = decimalSample(node);
  if (start === undefined) return undefined;
  const step = stepOf(node);
  const found = [start];
  for (const direction of [step, { units: -step.units, scale: step.scale }]) {
    let next = add(start, direction);
    for (let tries = 0; found.length < count && tries < count * 4; tries += 1, next = add(next, direction)) if (decimalHolds(node, next)) found.push(next);
  }
  return found.length >= count ? found.slice(0, count) : undefined;
};

const decimalEdge = (node: Node, use: RuleUseModel, accepted: Dec | undefined, refused: Dec | undefined): Edge[] =>
  accepted === undefined || !decimalHolds(node, accepted) ? [] : [{ rule: use.rule, path: [], accepted: { decimal: text(accepted) }, ...(refused === undefined ? {} : { refused: { decimal: text(refused) } }) }];

const decimalEdges = (node: Node): Edge[] => {
  const sample = decimalSample(node);
  if (sample === undefined) return [];
  const step = stepOf(node);
  return node.rules.flatMap((use) => {
    const bound = decimalOf(use.arguments["bound"]);
    const lowest = bound === undefined ? undefined : ceilTo(bound, step);
    const highest = bound === undefined ? undefined : floorTo(bound, step);
    switch (use.rule) {
      case `${RULE}at-least-bound`:
        return lowest === undefined || bound === undefined ? [] : decimalEdge(node, use, lowest, compare(highest ?? bound, bound) < 0 ? highest : minus(bound, step));
      case `${RULE}more-than-bound`:
        return highest === undefined ? [] : decimalEdge(node, use, add(highest, step), highest);
      case `${RULE}at-most-bound`:
        return highest === undefined ? [] : decimalEdge(node, use, highest, add(highest, step));
      case `${RULE}less-than-bound`:
        return lowest === undefined ? [] : decimalEdge(node, use, minus(lowest, step), lowest);
      case `${RULE}at-most-fraction-digits`: {
        const digits = countOf(use.arguments["digits"]) ?? 0;
        const finer = add(sample, unit(digits));
        return decimalEdge(node, use, decimalHolds(node, finer) ? finer : sample, add(sample, unit(digits + 1)));
      }
      case `${RULE}multiple-of-factor`: {
        const factor = decimalOf(use.arguments["factor"]);
        if (factor === undefined) return [];
        const small = unit(digitsOf(factor));
        const off = isMultiple(small, factor) ? unit(digitsOf(factor) + 1) : small;
        const up = add(sample, off);
        return decimalEdge(node, use, sample, decimalHolds(node, up, use.rule) ? up : minus(sample, off));
      }
      case `${RULE}one-of-choices`: {
        const choices = listOf(use.arguments["choices"]).flatMap((choice) => decimalOf(choice) ?? []);
        const near = choices.flatMap((choice) => [add(choice, step), minus(choice, step)]).filter((value) => !choices.some((choice) => compare(choice, value) === 0));
        return decimalEdge(node, use, sample, near.find((value) => decimalHolds(node, value, use.rule)) ?? near[0]);
      }
      default:
        return [];
    }
  });
};

const codePoints = (value: string): number => [...value].length;

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const MISSES = ["!", " ", "A", "a", "0", "-"];

const stringsOf = (node: Node, name: string, argument: string): string[] =>
  uses(node, name).flatMap((use) => {
    const value = use.arguments[argument];
    return value !== undefined && "string" in value ? [value.string] : [];
  });

const compiled = new Map<string, RegExp | undefined>();

const regexFor = (source: string): RegExp | undefined => {
  if (!compiled.has(source)) compiled.set(source, regexOf(source));
  return compiled.get(source);
};

interface StringTest {
  key: string;
  length: (value: string) => boolean;
  shape: (value: string) => boolean;
}

const tests = new WeakMap<RuleUseModel[], StringTest>();

const testOf = (node: Node): StringTest => {
  const known = tests.get(node.rules);
  if (known !== undefined) return known;
  const [low, high] = [fewest(node, "at-least-characters"), most(node, "at-most-characters")];
  const choices = choicesOf(node);
  const regexes = stringsOf(node, "matches-pattern", "pattern").map(regexFor);
  const formats = stringsOf(node, "standard-format", "format");
  const made: StringTest = {
    key: JSON.stringify(node.rules),
    length: (value) => (low === 0 || codePoints(value) >= low) && (high === Number.POSITIVE_INFINITY || codePoints(value) <= high),
    shape: (value) => (choices.length === 0 || inChoices(node, { string: value })) && regexes.every((regex) => regex?.test(value) ?? false) && formats.every((format) => hasFormat(format, value)),
  };
  tests.set(node.rules, made);
  return made;
};

const lengthHolds = (node: Node, value: string): boolean => testOf(node).length(value);

const shapeHolds = (node: Node, value: string): boolean => testOf(node).shape(value);

const stringHolds = (node: Node, value: string): boolean => lengthHolds(node, value) && shapeHolds(node, value);

const lengthOf = (node: Node): number => Math.min(Math.max(1, fewest(node, "at-least-characters")), most(node, "at-most-characters"));

const stringCandidates = (node: Node, length: number): string[] => {
  const choices = choicesOf(node);
  if (choices.length > 0) return [...new Set(choices.flat().flatMap((choice) => ("string" in choice ? [choice.string] : [])))];
  const [format] = stringsOf(node, "standard-format", "format");
  const sources = stringsOf(node, "matches-pattern", "pattern");
  const matched = [...new Set(sources.flatMap((source) => matchesOf(source, length)))];
  if (format !== undefined) {
    const few = [...fewOfFormat(format), ...matched].filter((value) => stringHolds(node, value));
    return few.length > 0 ? few : manyOfFormat(format).filter((value) => stringHolds(node, value));
  }
  if (sources.length > 0) return matched;
  return length === 0 ? [""] : [...LETTERS].map((letter) => `${letter}${"a".repeat(length - 1)}`);
};

const good = new Map<string, string[]>();

const goodStrings = (node: Node, length: number): string[] => {
  const size = stringsOf(node, "standard-format", "format").length > 0 ? lengthOf(node) : length;
  const key = `${String(size)} ${testOf(node).key}`;
  const known = good.get(key);
  if (known !== undefined) return known;
  const made = [...new Set(stringCandidates(node, size).filter((value) => stringHolds(node, value)))];
  good.set(key, made);
  return made;
};

const stringValues = (node: Node, count: number): string[] | undefined => {
  const found = goodStrings(node, lengthOf(node));
  return found.length >= count ? found.slice(0, count) : undefined;
};

const runsOf = (node: Node, length: number): string[] => {
  const [source] = length > LONG ? stringsOf(node, "matches-pattern", "pattern") : [];
  return source === undefined ? [] : [...new Set(matchesOf(source, length).flatMap((value) => [...value]))].map((character) => character.repeat(length));
};

const ofLength = (node: Node, length: number, holds: (value: string) => boolean): string | undefined =>
  [...stringCandidates(node, length), "a".repeat(length), ...runsOf(node, length)].find((value) => codePoints(value) === length && holds(value));

const nearMiss = (node: Node, sample: string, source: string): string | undefined => {
  const regex = regexFor(source);
  if (regex === undefined) return undefined;
  const points = [...sample];
  for (let index = points.length - 1; index >= 0; index -= 1) {
    for (const miss of MISSES) {
      const value = [...points.slice(0, index), miss, ...points.slice(index + 1)].join("");
      if (!regex.test(value) && lengthHolds(node, value)) return value;
    }
  }
  return [`${sample}!`, ""].find((value) => !regex.test(value));
};

const stringEdges = (node: Node): Edge[] => {
  const sample = stringValues(node, 1)?.[0];
  if (sample === undefined) return [];
  return node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    const pair = (accepted: string | undefined, refused: string | undefined): Edge[] =>
      accepted !== undefined && stringHolds(node, accepted) ? [{ rule: use.rule, path: [], accepted: { string: accepted }, ...(refused === undefined ? {} : { refused: { string: refused } }) }] : [];
    switch (use.rule) {
      case `${RULE}at-least-characters`:
        return pair(
          ofLength(node, count, (value) => stringHolds(node, value)),
          count > 0 ? ofLength(node, count - 1, (value) => shapeHolds(node, value)) ?? "a".repeat(count - 1) : undefined,
        );
      case `${RULE}at-most-characters`:
        return pair(
          ofLength(node, count, (value) => stringHolds(node, value)),
          ofLength(node, count + 1, (value) => shapeHolds(node, value)) ?? "a".repeat(count + 1),
        );
      case `${RULE}one-of-choices`: {
        const choices = listOf(use.arguments["choices"]);
        const length = lengthOf(node);
        const outside = [...LETTERS].map((letter) => `${letter}${"a".repeat(length - 1)}`).find((value) => !choices.some((choice) => sameValue(choice, { string: value })));
        return pair(sample, outside);
      }
      case `${RULE}matches-pattern`: {
        const source = use.arguments["pattern"];
        return source !== undefined && "string" in source ? pair(sample, nearMiss(node, sample, source.string)) : [];
      }
      case `${RULE}standard-format`: {
        const format = use.arguments["format"];
        return format !== undefined && "string" in format ? pair(sample, missOfFormat(format.string)) : [];
      }
      default:
        return [];
    }
  });
};

const booleanValues = (node: Node): boolean[] => [true, false].filter((value) => inChoices(node, { boolean: value }));

const booleanEdges = (node: Node): Edge[] => {
  const [sample] = booleanValues(node);
  if (sample === undefined) return [];
  return uses(node, "one-of-choices").map((use) => {
    const outside = [true, false].find((value) => !listOf(use.arguments["choices"]).some((choice) => sameValue(choice, { boolean: value })));
    return { rule: use.rule, path: [], accepted: { boolean: sample }, ...(outside === undefined ? {} : { refused: { boolean: outside } }) };
  });
};

const valuesOf = (ctx: Ctx, typed: Typed, count: number, distinct: boolean, depth: number): ValueModel[] | undefined => {
  if (count === 0) return [];
  if (depth > DEPTH) return undefined;
  const node = resolve(ctx, typed);
  if (node === undefined) return undefined;
  const { shape } = node;
  if (ownRules(node).length > 0 && distinct && count > 1) {
    const sample = sampleNode(ctx, node, depth);
    if (sample === undefined) return undefined;
    const found = unique([sample, ...candidatesOf(ctx, node, sample, depth)]).filter((value) => accepts(ctx, node, value));
    return found.length >= count ? found.slice(0, count) : undefined;
  }
  if (!distinct || count === 1) {
    const one = sampleNode(ctx, node, depth);
    return one === undefined ? undefined : Array.from({ length: count }, () => one);
  }
  if ("kind" in shape) {
    if (shape.kind === "decimal") return decimalValues(node, count)?.map((value) => ({ decimal: text(value) }));
    if (shape.kind === "string") return stringValues(node, count)?.map((value) => ({ string: value }));
    const values = booleanValues(node);
    return values.length >= count ? values.slice(0, count).map((value) => ({ boolean: value })) : undefined;
  }
  const sample = sampleNode(ctx, node, depth);
  if (sample === undefined || !("map" in sample)) return undefined;
  if ("properties" in shape) {
    for (const [name, child] of shape.properties) {
      if (!(name in sample.map)) continue;
      const values = valuesOf(ctx, child, count, true, depth + 1);
      if (values !== undefined) return values.map((value) => ({ map: { ...sample.map, [name]: value } }));
    }
  }
  return undefined;
};

const sampleNode = (ctx: Ctx, node: Node, depth: number): ValueModel | undefined =>
  depth > DEPTH ? undefined : remembered(ctx, `sample ${JSON.stringify(node.source)}`, () => inType(node.source, () => sampleFresh(ctx, node, depth)));

const sampleFresh = (ctx: Ctx, node: Node, depth: number): ValueModel | undefined => {
  const raw = rawSample(ctx, node, depth);
  if (raw === undefined || ownRules(node).length === 0) return raw;
  if (accepts(ctx, node, raw)) return raw;
  return candidatesOf(ctx, node, raw, depth).find((value) => accepts(ctx, node, value)) ?? shapesOf(ctx, node, depth)[0];
};

const MOST_OPTIONAL = 6;

const subsetsOf = <T>(items: T[]): T[][] => items.reduce<T[][]>((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]);

const shapesOf = (ctx: Ctx, node: Node, depth: number): ValueModel[] => remembered(ctx, `shapes ${JSON.stringify(node.source)}`, () => inType(node.source, () => shapesFresh(ctx, node, depth)));

const shapesFresh = (ctx: Ctx, node: Node, depth: number): ValueModel[] => {
  const raw = rawSample(ctx, node, depth);
  if (raw === undefined || !("map" in raw) || !("properties" in node.shape) || ownRules(node).length === 0) return [];
  const optional = node.shape.properties.flatMap(([name, , required]) => (required || raw.map[name] === undefined ? [] : [name])).slice(0, MOST_OPTIONAL);
  const choices = node.shape.properties.flatMap(([name, child]): [string, ValueModel[]][] => {
    const inner = resolve(ctx, child);
    const isChoice = inner !== undefined && (choicesOf(inner).length > 0 || ("kind" in inner.shape && inner.shape.kind === "boolean"));
    const values = !isChoice || raw.map[name] === undefined ? [] : poolOf(ctx, child, depth + 1);
    return values.length < 2 ? [] : [[name, values]];
  });
  const chosen = choices.reduce<Patch[]>((patches, [name, values]) => (patches.length * values.length > SEARCH ? patches : patches.flatMap((patch) => values.map((value): Patch => [...patch, [name, value]]))), [[]]);
  const missing = subsetsOf(optional);
  return chosen.flatMap((patch) => missing.map((names) => patched(raw, [...patch, ...names.map((name): Patch[number] => [name, undefined])])).find((value) => accepts(ctx, node, value)) ?? []);
};

const rawSample = (ctx: Ctx, node: Node, depth: number): ValueModel | undefined => {
  const { shape } = node;
  if ("kind" in shape) {
    if (shape.kind === "decimal") {
      const sample = decimalSample(node);
      return sample === undefined ? undefined : { decimal: text(sample) };
    }
    if (shape.kind === "string") {
      const sample = stringValues(node, 1)?.[0];
      return sample === undefined ? undefined : { string: sample };
    }
    const [sample] = booleanValues(node);
    return sample === undefined ? undefined : { boolean: sample };
  }
  if ("properties" in shape) {
    const entries: [string, ValueModel][] = [];
    for (const [name, child, required] of shape.properties) {
      const value = sampleOf(ctx, child.type, child.env, depth + 1);
      if (value !== undefined) entries.push([name, value]);
      else if (required) return undefined;
    }
    return { map: Object.fromEntries(entries) };
  }
  if ("items" in shape) {
    const items = valuesOf(ctx, shape.items, fewest(node, "at-least-items"), uses(node, "distinct-items").length > 0, depth + 1);
    return items === undefined || items.length > most(node, "at-most-items") ? undefined : { list: items };
  }
  if ("keys" in shape) {
    const count = fewest(node, "at-least-entries");
    if (count > most(node, "at-most-entries")) return undefined;
    const keys = valuesOf(ctx, shape.keys, count, true, depth + 1);
    const value = count === 0 ? undefined : sampleOf(ctx, shape.values.type, shape.values.env, depth + 1);
    if (keys === undefined || (count > 0 && value === undefined)) return undefined;
    return { map: Object.fromEntries(keys.flatMap((key) => ("string" in key && value !== undefined ? [[key.string, value]] : []))) };
  }
  for (const [name, variant] of shape.variants) {
    const value = sampleOf(ctx, variant.type, variant.env, depth + 1);
    if (value === undefined) continue;
    return "map" in value ? { map: { [shape.tag]: { string: name }, ...value.map } } : undefined;
  }
  return undefined;
};

function sampleOf(ctx: Ctx, type: TypeModel, env: Record<string, Typed>, depth: number): ValueModel | undefined {
  const node = resolve(ctx, { type, env });
  return node === undefined ? undefined : sampleNode(ctx, node, depth);
}

const wrap = (edges: Edge[], into: (value: ValueModel) => ValueModel, path: (edge: Edge) => Path): Edge[] =>
  edges.map((edge) => ({ rule: edge.rule, path: path(edge), accepted: into(edge.accepted), ...(edge.refused === undefined ? {} : { refused: into(edge.refused) }) }));

const sized = (rule: string, path: Path, accepted: ValueModel | undefined, refused: ValueModel | undefined): Edge[] => (accepted === undefined ? [] : [{ rule, path, accepted, ...(refused === undefined ? {} : { refused }) }]);

const MOST_TRIED = 1000;

const mostSized = (rule: string, count: number, low: number, make: (count: number) => ValueModel | undefined): Edge[] =>
  count > Math.max(low, MOST_TRIED) ? sized(rule, [], make(Math.max(low, MOST_TRIED)), undefined) : sized(rule, [], make(count), make(count + 1));

const listEdges = (ctx: Ctx, node: Node, items: Typed, sample: ValueModel[], depth: number): Edge[] => {
  const unique = uses(node, "distinct-items").length > 0;
  const list = (count: number): ValueModel | undefined => {
    const values = count < 0 ? undefined : valuesOf(ctx, items, count, unique, depth + 1);
    return values === undefined ? undefined : { list: values };
  };
  const own = node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    switch (use.rule) {
      case `${RULE}at-least-items`:
        return count <= most(node, "at-most-items") ? sized(use.rule, [], list(count), list(count - 1)) : [];
      case `${RULE}at-most-items`:
        return count >= fewest(node, "at-least-items") ? mostSized(use.rule, count, fewest(node, "at-least-items"), list) : [];
      case `${RULE}distinct-items`: {
        const size = Math.max(2, fewest(node, "at-least-items"));
        if (size > most(node, "at-most-items")) return [];
        const values = valuesOf(ctx, items, size, true, depth + 1);
        const [first] = values ?? [];
        return values === undefined || first === undefined ? [] : sized(use.rule, [1], { list: values }, { list: [first, ...values.slice(0, -1)] });
      }
      default:
        return [];
    }
  });
  const base = sample.length > 0 ? sample : most(node, "at-most-items") >= 1 ? (valuesOf(ctx, items, 1, false, depth + 1) ?? []) : [];
  if (base.length === 0) return own;
  return [...own, ...wrap(edgesAt(ctx, items, depth + 1), (value) => ({ list: [value, ...base.slice(1)] }), (edge) => [0, ...edge.path])];
};

const mapEdges = (ctx: Ctx, node: Node, keys: Typed, values: Typed, sample: Record<string, ValueModel>, depth: number): Edge[] => {
  const value = sampleOf(ctx, values.type, values.env, depth + 1);
  if (value === undefined) return [];
  const map = (count: number): ValueModel | undefined => {
    const found = count < 0 ? undefined : valuesOf(ctx, keys, count, true, depth + 1);
    return found === undefined ? undefined : { map: Object.fromEntries(found.flatMap((key) => ("string" in key ? [[key.string, value]] : []))) };
  };
  const own = node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    switch (use.rule) {
      case `${RULE}at-least-entries`:
        return count <= most(node, "at-most-entries") ? sized(use.rule, [], map(count), map(count - 1)) : [];
      case `${RULE}at-most-entries`:
        return count >= fewest(node, "at-least-entries") ? mostSized(use.rule, count, fewest(node, "at-least-entries"), map) : [];
      default:
        return [];
    }
  });
  const first = Object.keys(sample)[0] ?? (most(node, "at-most-entries") >= 1 ? (valuesOf(ctx, keys, 1, false, depth + 1)?.[0] as { string: string } | undefined)?.string : undefined);
  if (first === undefined) return own;
  const rest = Object.fromEntries(Object.entries(sample).filter(([key]) => key !== first));
  const keyOf = (key: ValueModel): string => ("string" in key ? key.string : "");
  const keyEdges = edgesAt(ctx, keys, depth + 1).map((edge) => ({
    rule: edge.rule,
    path: [keyOf(edge.refused ?? edge.accepted), ...edge.path],
    accepted: { map: { ...rest, [keyOf(edge.accepted)]: sample[first] ?? value } },
    ...(edge.refused === undefined ? {} : { refused: { map: { ...rest, [keyOf(edge.refused)]: sample[first] ?? value } } }),
  }));
  return [...own, ...keyEdges, ...wrap(edgesAt(ctx, values, depth + 1), (inner) => ({ map: { ...rest, [first]: inner } }), (edge) => [first, ...edge.path])];
};

const objectEdges = (ctx: Ctx, node: Node, properties: [string, Typed, boolean][], sample: Record<string, ValueModel>, depth: number): Edge[] => {
  const own = uses(node, "required-properties").flatMap((use) =>
    listOf(use.arguments["properties"]).flatMap((name): Edge[] => {
      if (!("string" in name) || !(name.string in sample)) return [];
      return [{ rule: use.rule, path: [name.string], accepted: { map: sample }, refused: { map: Object.fromEntries(Object.entries(sample).filter(([key]) => key !== name.string)) } }];
    }),
  );
  const nested = properties.flatMap(([name, child]) => (name in sample ? wrap(edgesAt(ctx, child, depth + 1), (value) => ({ map: { ...sample, [name]: value } }), (edge) => [name, ...edge.path]) : []));
  return [...own, ...nested];
};

const shapeEdges = (ctx: Ctx, node: Node, sample: ValueModel, depth: number): Edge[] => {
  const { shape } = node;
  if ("kind" in shape) return shape.kind === "decimal" ? decimalEdges(node) : shape.kind === "string" ? stringEdges(node) : booleanEdges(node);
  if ("items" in shape) return "list" in sample ? listEdges(ctx, node, shape.items, sample.list, depth) : [];
  if ("keys" in shape) return "map" in sample ? mapEdges(ctx, node, shape.keys, shape.values, sample.map, depth) : [];
  if ("properties" in shape) return "map" in sample ? objectEdges(ctx, node, shape.properties, sample.map, depth) : [];
  const { tag } = shape;
  return shape.variants.flatMap(([name, variant]) =>
    wrap(edgesAt(ctx, variant, depth + 1), (value) => ("map" in value ? { map: { [tag]: { string: name }, ...value.map } } : value), (edge) => edge.path),
  );
};

const holds = (ctx: Ctx, node: Node, edge: Edge): boolean => accepts(ctx, node, edge.accepted) && (edge.refused === undefined || refusesAt(ctx, node, edge.refused, edge.rule, edge.path) !== undefined);

const repaired = (ctx: Ctx, node: Node, edge: Edge, depth: number): Edge | undefined => {
  if (holds(ctx, node, edge)) return edge;
  if (!("map" in edge.accepted)) return undefined;
  const { map } = edge.accepted;
  const refused = edge.refused !== undefined && "map" in edge.refused ? edge.refused.map : undefined;
  const [first] = edge.path;
  for (const patch of patchesOf(ctx, node, map, depth, typeof first === "string" ? first : undefined)) {
    const tried: Edge = { rule: edge.rule, path: edge.path, accepted: patched(edge.accepted, patch), ...(refused === undefined ? {} : { refused: patched({ map: refused }, patch) }) };
    if (holds(ctx, node, tried)) return tried;
  }
  return undefined;
};

const ownRuleEdges = (ctx: Ctx, node: Node, sample: ValueModel, depth: number): Edge[] => {
  const candidates = candidatesOf(ctx, node, sample, depth);
  return ownRules(node).map((use) => {
    const refused = candidates.find((value) => refusesAt(ctx, node, value, use.rule, []) === "only") ?? candidates.find((value) => refusesAt(ctx, node, value, use.rule, []) !== undefined);
    return { rule: use.rule, path: [], accepted: sample, ...(refused === undefined ? {} : { refused }) };
  });
};

const edgesAt = (ctx: Ctx, typed: Typed, depth: number): Edge[] => (depth > DEPTH ? [] : remembered(ctx, `edges ${JSON.stringify(typed)}`, () => inType(typed, () => edgesFresh(ctx, typed, depth))));

const edgesFresh = (ctx: Ctx, typed: Typed, depth: number): Edge[] => {
  const node = resolve(ctx, typed);
  if (node === undefined) return [];
  const sample = sampleNode(ctx, node, depth);
  if (sample === undefined) return [];
  const edges = shapeEdges(ctx, node, sample, depth);
  if (ownRules(node).length === 0) return edges;
  return [...ownRuleEdges(ctx, node, sample, depth), ...edges.flatMap((edge) => repaired(ctx, node, edge, depth) ?? [])];
};

const poolOf = (ctx: Ctx, typed: Typed, depth: number): ValueModel[] => (depth > DEPTH ? [] : remembered(ctx, `pool ${JSON.stringify(typed)}`, () => inType(typed, () => poolFresh(ctx, typed, depth))));

const poolFresh = (ctx: Ctx, typed: Typed, depth: number): ValueModel[] => {
  const node = resolve(ctx, typed);
  if (node === undefined) return [];
  const sample = sampleNode(ctx, node, depth);
  const edges = sample === undefined ? [] : shapeEdges(ctx, node, sample, depth).map((edge) => edge.accepted);
  const shapes = shapesOf(ctx, node, depth);
  return unique([...(sample === undefined ? [] : [sample]), ...shapes, ...edges, ...leafValues(node), ...(valuesOf(ctx, typed, 3, true, depth) ?? [])]).slice(0, POOL + shapes.length);
};

const patched = (value: ValueModel, patch: Patch): ValueModel => {
  if (!("map" in value)) return value;
  const entries = Object.entries({ ...value.map, ...Object.fromEntries(patch) });
  return { map: Object.fromEntries(entries.flatMap(([name, next]) => (next === undefined ? [] : [[name, next] as const]))) };
};

const leafValues = (node: Node): ValueModel[] => {
  const { shape } = node;
  if (!("kind" in shape)) return [];
  if (shape.kind === "decimal") return (decimalValues(node, 1) ?? []).concat(decimalValues(node, POOL) ?? []).map((value) => ({ decimal: text(value) }));
  if (shape.kind === "string") return goodStrings(node, lengthOf(node)).slice(0, POOL).map((value) => ({ string: value }));
  return booleanValues(node).map((value) => ({ boolean: value }));
};

const farValues = (node: Node): ValueModel[] => {
  const { shape } = node;
  if (!("kind" in shape) || shape.kind !== "decimal") return [];
  return FAR.flatMap((units) => [units, -units]).flatMap((units) => (decimalHolds(node, { units, scale: 0 }) ? [{ decimal: String(units) }] : []));
};

const candidatesOf = (ctx: Ctx, node: Node, sample: ValueModel, depth: number): ValueModel[] => {
  const { shape } = node;
  if ("map" in sample && "properties" in shape) return patchesOf(ctx, node, sample.map, depth).map((patch) => patched(sample, patch));
  if ("items" in shape) {
    const pool = poolOf(ctx, shape.items, depth + 1);
    const lists = [[], ...pool.map((item) => [item]), ...pool.flatMap((left) => pool.map((right) => [left, right]))];
    return lists.map((list) => ({ list })).slice(0, SEARCH);
  }
  if ("keys" in shape) {
    const keys = poolOf(ctx, shape.keys, depth + 1).flatMap((key) => ("string" in key ? [key.string] : []));
    const values = poolOf(ctx, shape.values, depth + 1);
    const maps = [{}, ...keys.flatMap((key) => values.map((value) => ({ [key]: value }))), ...keys.flatMap((left) => keys.filter((right) => right !== left).map((right) => ({ [left]: values[0] as ValueModel, [right]: values[0] as ValueModel })))];
    return values.length === 0 ? [] : maps.map((map) => ({ map })).slice(0, SEARCH);
  }
  return [...leafValues(node), ...farValues(node)];
};

const patchesOf = (ctx: Ctx, node: Node, map: Record<string, ValueModel>, depth: number, skip?: string): Patch[] => {
  const { shape } = node;
  if (!("properties" in shape)) return [];
  const properties = shape.properties.filter(([name]) => name !== skip);
  const choices = properties.map(([name, child, required]): [string, (ValueModel | undefined)[]] => {
    const current = map[name];
    const pool = poolOf(ctx, child, depth + 1).filter((value) => current === undefined || !sameValue(value, current));
    return [name, [...pool, ...(required || current === undefined ? [] : [undefined])]];
  });
  const singlesOf = (part: [string, (ValueModel | undefined)[]][]): Patch[] => part.flatMap(([name, values]) => values.map((value): Patch => [[name, value]]));
  const pairsOf = (part: [string, (ValueModel | undefined)[]][]): Patch[] => {
    const pairs: Patch[] = [];
    for (let left = 0; left < part.length && pairs.length < SEARCH; left += 1) {
      for (let right = left + 1; right < part.length && pairs.length < SEARCH; right += 1) {
        const [leftName, leftValues] = part[left] as [string, (ValueModel | undefined)[]];
        const [rightName, rightValues] = part[right] as [string, (ValueModel | undefined)[]];
        for (const leftValue of leftValues) for (const rightValue of rightValues) pairs.push([[leftName, leftValue], [rightName, rightValue]]);
      }
    }
    return pairs.slice(0, SEARCH);
  };
  return [...singlesOf(choices), ...pairsOf(choices)];
};

const publicSample = (models: Models, type: TypeModel, checker?: Checker): ValueModel | undefined => sampleOf({ models, checker, memo: new Map() }, type, {}, 0);

export { publicSample as sampleOf };

export const edgesOf = (models: Models, type: TypeModel, checker?: Checker): Edge[] => edgesAt({ models, checker, memo: new Map() }, { type, env: {} }, 0);

const LIST = "urn:urn-smith:core:definition:list-of";
const MAP = "urn:urn-smith:core:definition:map-of";

const SAMPLED: Partial<Record<TypeKind, TypeModel>> = {
  decimal: { kind: "decimal" },
  string: { kind: "string" },
  boolean: { kind: "boolean" },
  array: { ref: LIST, arguments: { t: { kind: "decimal" } } },
  map: { ref: MAP, arguments: { t: { kind: "decimal" } } },
};

export const filledType = (type: TypeModel, parameters: Record<string, TypeKind[] | "any">): TypeModel => {
  const given = Object.entries(parameters).flatMap(([name, kinds]): [string, Typed][] => {
    const [sampled] = kinds === "any" ? [SAMPLED.decimal] : kinds.flatMap((kind) => SAMPLED[kind] ?? []);
    return sampled === undefined ? [] : [[name, { type: sampled, env: {} }]];
  });
  return closed({ type, env: Object.fromEntries(given) });
};

export const inputsOf = (models: Models, type: TypeModel, checker?: Checker): ValueModel[] => {
  const ctx: Ctx = { models, checker, memo: new Map() };
  const node = resolve(ctx, { type, env: {} });
  const sample = node === undefined ? undefined : sampleNode(ctx, node, 0);
  if (node === undefined || sample === undefined) return [];
  const tried = "map" in sample ? patchesOf(ctx, node, sample.map, 0).map((patch) => patched(sample, patch)) : candidatesOf(ctx, node, sample, 0);
  const shapes = shapesOf(ctx, node, 0);
  return unique([sample, ...shapes, ...tried, ...shapes.flatMap((each) => ("map" in each ? patchesOf(ctx, node, each.map, 0).map((patch) => patched(each, patch)) : []))]);
};

const SPREAD = 1000n;
const AWKWARD = ["0.5", "0.125", "0.01", "-0.5", "0.1", "1.005", "33.335"].map(dec);

const randomDecimal = (node: Node, random: Random): ValueModel | undefined => {
  const choices = choicesOf(node).flat();
  if (choices.length > 0) return pick(random, choices);
  const sample = decimalSample(node);
  if (sample === undefined) return undefined;
  const special = random() < 0.2 ? pick(random, [...AWKWARD, ...FAR.map((units) => ({ units, scale: 0 }))].filter((value) => decimalHolds(node, value))) : undefined;
  if (special !== undefined) return { decimal: text(special) };
  const stepped = uses(node, "multiple-of-factor").length + uses(node, "at-most-fraction-digits").length > 0;
  const step = stepped ? stepOf(node) : unit(stepOf(node).scale + (pick(random, [0, 0, 1, 2, 3]) ?? 0));
  const lows = [...boundsOf(node, "at-least-bound"), ...boundsOf(node, "more-than-bound")].map(({ bound }) => ceilTo(bound, step));
  const highs = [...boundsOf(node, "at-most-bound"), ...boundsOf(node, "less-than-bound")].map(({ bound }) => floorTo(bound, step));
  const near = { units: step.units * SPREAD, scale: step.scale };
  const whole = { units: SPREAD, scale: 0 };
  const spread = compare(near, whole) < 0 ? whole : near;
  const low = lows.reduce((most, bound) => (compare(bound, most) > 0 ? bound : most), minus(sample, spread));
  const high = highs.reduce((least, bound) => (compare(bound, least) < 0 ? bound : least), add(sample, spread));
  const [from, to, scale] = same(low, high);
  const [unitStep] = same(step, { units: 0n, scale });
  if (to < from || unitStep === 0n) return { decimal: text(sample) };
  const count = (to - from) / unitStep;
  for (let tries = 0; tries < 8; tries += 1) {
    const value = { units: from + BigInt(Math.floor(random() * (Number(count) + 1))) * unitStep, scale };
    if (decimalHolds(node, value)) return { decimal: text(value) };
  }
  return { decimal: text(sample) };
};

const LONGER = 40;

const freshString = (ctx: Ctx, node: Node, random: Random, length: number): string | undefined => {
  const [format] = stringsOf(node, "standard-format", "format");
  if (format !== undefined) return randomOfFormat(format, random);
  const source = stringsOf(node, "matches-pattern", "pattern").at(-1);
  const pattern = source === undefined ? undefined : remembered(ctx, `pattern ${source}`, () => readPattern(source));
  return pattern === undefined ? randomFree(length, random) : randomMatch(pattern, length, random);
};

const randomString = (ctx: Ctx, node: Node, random: Random): ValueModel | undefined => {
  const low = fewest(node, "at-least-characters");
  const length = Math.min(between(random, low, low + (random() < 0.1 ? LONGER : 8)), most(node, "at-most-characters"));
  if (choicesOf(node).length === 0) {
    for (let tries = 0; tries < 8; tries += 1) {
      const value = freshString(ctx, node, random, length);
      if (value !== undefined && stringHolds(node, value)) return { string: value };
    }
  }
  const found = pick(random, goodStrings(node, length)) ?? stringValues(node, 1)?.[0];
  return found === undefined ? undefined : { string: found };
};

const LONG_LIST = 12;

const randomSize = (random: Random, low: number, high: number, depth: number): number => Math.min(between(random, low, low + (depth < 2 && random() < 0.15 ? LONG_LIST : 3)), high);

const randomNode = (ctx: Ctx, typed: Typed, random: Random, depth: number): ValueModel | undefined => inType(typed, () => randomFresh(ctx, typed, random, depth));

const randomFresh = (ctx: Ctx, typed: Typed, random: Random, depth: number): ValueModel | undefined => {
  const node = depth > DEPTH ? undefined : resolve(ctx, typed);
  if (node === undefined) return undefined;
  const { shape } = node;
  if ("kind" in shape) {
    if (shape.kind === "decimal") return randomDecimal(node, random);
    if (shape.kind === "string") return randomString(ctx, node, random);
    const found = pick(random, booleanValues(node));
    return found === undefined ? undefined : { boolean: found };
  }
  if ("properties" in shape) {
    const entries: [string, ValueModel][] = [];
    for (const [name, child, required] of shape.properties) {
      if (!required && random() < 0.5) continue;
      const value = randomNode(ctx, child, random, depth + 1) ?? sampleOf(ctx, child.type, child.env, depth + 1);
      if (value !== undefined) entries.push([name, value]);
      else if (required) return undefined;
    }
    return { map: Object.fromEntries(entries) };
  }
  if ("items" in shape) {
    const low = fewest(node, "at-least-items");
    const count = randomSize(random, low, most(node, "at-most-items"), depth);
    const items = Array.from({ length: count }, () => randomNode(ctx, shape.items, random, depth + 1));
    if (items.some((item) => item === undefined)) return undefined;
    return { list: items as ValueModel[] };
  }
  if ("keys" in shape) {
    const low = fewest(node, "at-least-entries");
    const count = randomSize(random, low, most(node, "at-most-entries"), depth);
    const map: Record<string, ValueModel> = {};
    for (let index = 0; index < count * 4 && Object.keys(map).length < count; index += 1) {
      const key = randomNode(ctx, shape.keys, random, depth + 1);
      const value = randomNode(ctx, shape.values, random, depth + 1);
      if (key === undefined || value === undefined || !("string" in key)) return undefined;
      map[key.string] = value;
    }
    return { map };
  }
  const variant = pick(random, shape.variants);
  if (variant === undefined) return undefined;
  const value = randomNode(ctx, variant[1], random, depth + 1);
  return value !== undefined && "map" in value ? { map: { [shape.tag]: { string: variant[0] }, ...value.map } } : undefined;
};

type Leaf = "decimal" | "string";

const leavesOf = (value: ValueModel): ValueModel[] => {
  if ("list" in value) return value.list.flatMap(leavesOf);
  if ("map" in value) return Object.values(value.map).flatMap(leavesOf);
  return "boolean" in value ? [] : [value];
};

interface Seeds {
  inputs: ValueModel[];
  leaves: Record<Leaf, ValueModel[]>;
}

const changedLeaf = (ctx: Ctx, typed: Typed, node: Node, kind: string, value: ValueModel, seeds: Seeds, random: Random, depth: number): ValueModel | undefined => {
  const part = random();
  if (part < 0.35 && (kind === "decimal" || kind === "string")) return pick(random, seeds.leaves[kind]);
  if (part < 0.65) return pick(random, poolOf(ctx, typed, depth));
  if (part < 0.85 && "string" in value) return { string: changedText(value.string, random) };
  if (part < 0.85 && "decimal" in value) return { decimal: text((random() < 0.5 ? add : minus)(dec(value.decimal), stepOf(node))) };
  return randomNode(ctx, typed, random, depth);
};

const changed = (ctx: Ctx, typed: Typed, value: ValueModel, seeds: Seeds, random: Random, depth: number): ValueModel | undefined => {
  const node = depth > DEPTH ? undefined : resolve(ctx, typed);
  if (node === undefined) return undefined;
  const { shape } = node;
  const inside = (child: Typed, inner: ValueModel): ValueModel | undefined => changed(ctx, child, inner, seeds, random, depth + 1);
  if ("kind" in shape) return changedLeaf(ctx, typed, node, shape.kind, value, seeds, random, depth);
  if ("properties" in shape && "map" in value) {
    const [name, child, required] = pick(random, shape.properties) ?? [];
    if (name === undefined || child === undefined) return undefined;
    const current = value.map[name];
    if (current === undefined) return patched(value, [[name, randomNode(ctx, child, random, depth + 1)]]);
    if (required === false && random() < 0.2) return patched(value, [[name, undefined]]);
    const next = inside(child, current);
    return next === undefined ? undefined : patched(value, [[name, next]]);
  }
  if ("items" in shape && "list" in value) {
    const at = between(random, 0, value.list.length);
    const item = value.list[at];
    const made = item === undefined || random() < 0.2 ? randomNode(ctx, shape.items, random, depth + 1) : random() < 0.3 ? item : inside(shape.items, item);
    if (item !== undefined && random() < 0.2) return { list: value.list.toSpliced(at, 1) };
    return made === undefined ? undefined : { list: value.list.toSpliced(at, random() < 0.5 && item !== undefined ? 1 : 0, made) };
  }
  if ("keys" in shape && "map" in value) {
    const name = pick(random, Object.keys(value.map));
    const current = name === undefined ? undefined : value.map[name];
    if (name === undefined || current === undefined || random() < 0.3) {
      const key = randomNode(ctx, shape.keys, random, depth + 1);
      return key !== undefined && "string" in key ? patched(value, [[key.string, randomNode(ctx, shape.values, random, depth + 1)]]) : undefined;
    }
    return patched(value, [[name, random() < 0.2 ? undefined : inside(shape.values, current)]]);
  }
  if ("variants" in shape && "map" in value && random() < 0.8) {
    const { [shape.tag]: tag, ...map } = value.map;
    const variant = shape.variants.find(([name]) => tag !== undefined && "string" in tag && tag.string === name);
    const next = variant === undefined ? undefined : inside(variant[1], { map });
    return tag !== undefined && next !== undefined && "map" in next ? { map: { [shape.tag]: tag, ...next.map } } : undefined;
  }
  return randomNode(ctx, typed, random, depth);
};

const changedInput = (ctx: Ctx, typed: Typed, seeds: Seeds, random: Random): ValueModel | undefined => {
  let value = pick(random, seeds.inputs);
  do value = value === undefined ? undefined : changed(ctx, typed, value, seeds, random, 0);
  while (value !== undefined && random() < 0.3);
  return value;
};

const DAY_ENDS: Record<string, [string, string]> = { date: ["", ""], "date-time": ["T00:00:00Z", "T23:59:59Z"] };
const EACH_YEAR = Array.from({ length: 10_000 }, (_, year) => String(year).padStart(4, "0"));

const lastDays = (ctx: Ctx, node: Node): ValueModel[] =>
  remembered(ctx, `days ${testOf(node).key}`, () => {
    const ends = DAY_ENDS[stringsOf(node, "standard-format", "format")[0] ?? ""];
    if (ends === undefined || choicesOf(node).length > 0) return [];
    const first = EACH_YEAR.map((year) => `${year}-01-01${ends[0]}`).find((value) => stringHolds(node, value));
    const last = EACH_YEAR.map((year) => `${year}-12-31${ends[1]}`).findLast((value) => stringHolds(node, value));
    return [first, last].flatMap((value) => (value === undefined ? [] : [{ string: value }]));
  });

const withLastDays = (ctx: Ctx, typed: Typed, value: ValueModel, depth: number): ValueModel[] => {
  const node = depth > DEPTH ? undefined : resolve(ctx, typed);
  if (node === undefined) return [];
  const { shape } = node;
  if ("kind" in shape) return shape.kind === "string" ? lastDays(ctx, node) : [];
  if (!("properties" in shape) || !("map" in value)) return [];
  return shape.properties.flatMap(([name, child]) => {
    const inner = value.map[name];
    return inner === undefined ? [] : withLastDays(ctx, child, inner, depth + 1).map((next) => patched(value, [[name, next]]));
  });
};

const DAY_BASES = 10;

const dayEdges = (ctx: Ctx, typed: Typed, node: Node, sample: ValueModel | undefined, given: ValueModel[]): ValueModel[] => {
  if (sample === undefined) return [];
  const { shape } = node;
  const shapesAt = (child: Typed): ValueModel[] => {
    const inner = resolve(ctx, child);
    return inner === undefined ? [] : shapesOf(ctx, inner, 1);
  };
  const held = "properties" in shape ? shape.properties.flatMap(([name, child]) => shapesAt(child).map((value) => patched(sample, [[name, value]]))) : [];
  return unique([sample, ...shapesOf(ctx, node, 0), ...held, ...given.slice(0, DAY_BASES)]).flatMap((value) => withLastDays(ctx, typed, value, 0));
};

const FEW = 100;

const fewDecimals = (node: Node): ValueModel[] | undefined => {
  if (choicesOf(node).length > 0) return unique(choicesOf(node)[0] ?? []).filter((value) => "decimal" in value && decimalHolds(node, dec(value.decimal)));
  const lows = [...boundsOf(node, "at-least-bound"), ...boundsOf(node, "more-than-bound")].map(({ bound }) => bound);
  const highs = [...boundsOf(node, "at-most-bound"), ...boundsOf(node, "less-than-bound")].map(({ bound }) => bound);
  const hasStep = uses(node, "at-most-fraction-digits").length > 0 || uses(node, "multiple-of-factor").length > 0;
  const [low] = lows.toSorted((one, other) => compare(other, one));
  const [high] = highs.toSorted(compare);
  if (!hasStep || low === undefined || high === undefined) return undefined;
  const step = stepOf(node);
  const found: Dec[] = [];
  for (let next = ceilTo(low, step); compare(next, high) <= 0; next = add(next, step)) if (found.push(next) > FEW) return undefined;
  return found.filter((value) => decimalHolds(node, value)).map((value) => ({ decimal: text(value) }));
};

const fewProperties = (ctx: Ctx, properties: [string, Typed, boolean][], depth: number): ValueModel[] | undefined => {
  let patches: Patch[] = [[]];
  for (const [name, child, required] of properties) {
    const values = fewValues(ctx, child, depth + 1);
    if (values === undefined) return undefined;
    const choices: Patch[number][] = [...values.map((value): Patch[number] => [name, value]), ...(required ? [] : [[name, undefined] as Patch[number]])];
    if (patches.length * choices.length > FEW) return undefined;
    patches = patches.flatMap((patch) => choices.map((choice): Patch => [...patch, choice]));
  }
  return patches.map((patch) => patched({ map: {} }, patch));
};

const fewValues = (ctx: Ctx, typed: Typed, depth: number): ValueModel[] | undefined => {
  const node = depth > DEPTH ? undefined : resolve(ctx, typed);
  if (node === undefined) return undefined;
  const { shape } = node;
  if ("properties" in shape) return fewProperties(ctx, shape.properties, depth);
  if ("variants" in shape) {
    const found = shape.variants.map(([name, variant]) => fewValues(ctx, variant, depth + 1)?.map((value) => patched(value, [[shape.tag, { string: name }]])));
    const values = found.includes(undefined) ? undefined : found.flatMap((each) => each ?? []);
    return values === undefined || values.length > FEW ? undefined : values;
  }
  if (!("kind" in shape)) return undefined;
  if (shape.kind === "boolean") return booleanValues(node).map((value) => ({ boolean: value }));
  if (shape.kind === "decimal") return fewDecimals(node);
  return choicesOf(node).length === 0 ? undefined : goodStrings(node, 1).map((value) => ({ string: value }));
};

const TRIES = 10;
const STALE = 200;

export interface PropertyInputs {
  inputs: ValueModel[];
  refused: number;
  own: number;
  every: boolean;
}

export interface Scenarios {
  inputs: ValueModel[];
  values: ValueModel[];
}

export const propertyInputsOf = (models: Models, type: TypeModel, checker: Checker, random: Random, count: number, scenarios: Scenarios = { inputs: [], values: [] }, first: readonly ValueModel[] = [], inputs: ValueModel[] = []): PropertyInputs => {
  const ctx: Ctx = { models, checker, memo: new Map() };
  const typed: Typed = { type, env: {} };
  const node = resolve(ctx, typed);
  if (node === undefined) return { inputs, refused: Number.POSITIVE_INFINITY, own: 0, every: false };
  const leaves = unique(scenarios.values.flatMap(leavesOf));
  const seeds: Seeds = { inputs: scenarios.inputs, leaves: { decimal: leaves.filter((value) => "decimal" in value), string: leaves.filter((value) => "string" in value) } };
  const seen = new Set(scenarios.inputs.map(identityOf));
  const own = unique(scenarios.inputs).filter((value) => issuesOf(ctx, node, value)?.length === 0).length;
  const sample = sampleNode(ctx, node, 0);
  let refused = sample === undefined ? Number.POSITIVE_INFINITY : 0;
  const take = (value: ValueModel | undefined): boolean => {
    if (value === undefined || seen.has(identityOf(value))) return false;
    seen.add(identityOf(value));
    if (issuesOf(ctx, node, value)?.length === 0) inputs.push(value);
    else refused += 1;
    return true;
  };
  const fill = (most: number, make: () => ValueModel | undefined): void => {
    let stale = 0;
    for (let tries = 0; inputs.length < most && tries < count * TRIES && stale < STALE; tries += 1) stale = take(make()) ? 0 : stale + 1;
  };
  first.forEach(take);
  dayEdges(ctx, typed, node, sample, scenarios.inputs).forEach(take);
  const few = fewValues(ctx, typed, 0);
  few?.forEach(take);
  const most = inputs.length + count;
  for (const value of [sample, ...edgesAt(ctx, typed, 0).map((edge) => edge.accepted)]) if (inputs.length < most) take(value);
  const edges = inputs.length;
  if (seeds.inputs.length > 0) fill(edges + Math.ceil(count / 2), () => changedInput(ctx, typed, seeds, random));
  fill(Math.max(most, inputs.length), () => randomNode(ctx, typed, random, 0));
  return { inputs, refused, own, every: few !== undefined };
};

export const modelOf = (value: unknown): ValueModel | undefined => {
  if (typeof value === "string") return { string: value };
  if (typeof value === "boolean") return { boolean: value };
  if (typeof value !== "object" || value === null) return undefined;
  if (Array.isArray(value)) {
    const list = value.map(modelOf);
    return list.includes(undefined) ? undefined : { list: list as ValueModel[] };
  }
  if (typeof (value as { equals?: unknown }).equals === "function") return { decimal: String(value) };
  const entries = Object.entries(value).map(([key, item]) => [key, modelOf(item)] as const);
  return entries.some(([, item]) => item === undefined) ? undefined : { map: Object.fromEntries(entries) as Record<string, ValueModel> };
};

export const plainOf = (value: ValueModel, decimal: (text: string) => unknown): unknown => {
  if ("decimal" in value) return decimal(value.decimal);
  if ("string" in value) return value.string;
  if ("boolean" in value) return value.boolean;
  if ("list" in value) return value.list.map((item) => plainOf(item, decimal));
  return Object.fromEntries(Object.entries(value.map).map(([key, item]) => [key, plainOf(item, decimal)]));
};
