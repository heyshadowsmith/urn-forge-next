import type { OperationModel, TypeKind, TypeModel, ValueModel } from "../model/model.ts";
import type { Models } from "../model/find.ts";
import { CORE } from "../model/parts.ts";
import { FEW, fewDecimals, randomDecimal, stepOf } from "./decimal-values.ts";
import { Dec } from "./decimals.ts";
import { type Checker, choicesOf, closed, type Ctx, DEPTH, type Edge, fewest, flagOf, identityOf, inType, issuesOf, most, type Node, partsOf, remembered, resolve, type Typed, unique } from "./nodes.ts";
import { changedText } from "./random-text.ts";
import { between, pick, type Random } from "./random.ts";
import { booleanValues, candidatesOf, edgesAt, objectOf, type Patch, patched, patchesOf, poolOf, sampleNode, sampleOf as sampleIn, shapesOf, variantOf } from "./samples.ts";
import { goodStrings, randomString, stringHolds, stringsOf, testOf } from "./text-values.ts";

export type { Checker, Edge } from "./nodes.ts";
export { type Random, seeded } from "./random.ts";

export const sampleOf = (models: Models, type: TypeModel, checker?: Checker): ValueModel | undefined => sampleIn({ models, checker, memo: new Map() }, { type, env: {} }, 0);

export const edgesOf = (models: Models, type: TypeModel, checker?: Checker): Edge[] => edgesAt({ models, checker, memo: new Map() }, { type, env: {} }, 0);

const SAMPLED: Partial<Record<TypeKind, TypeModel>> = {
  decimal: { kind: "decimal" },
  string: { kind: "string" },
  boolean: { kind: "boolean" },
  array: { ref: `${CORE}:definition:list-of`, arguments: { t: { kind: "decimal" } } },
  map: { ref: `${CORE}:definition:map-of`, arguments: { t: { kind: "decimal" } } },
};

export const inputTypeOf = ({ input, typeParameters }: OperationModel): TypeModel => filledType(input, typeParameters);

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
  return unique([sample, ...shapes, ...tried, ...shapes.flatMap((each) => candidatesOf(ctx, node, each, 0))]);
};

const LONG_LIST = 12;

const randomSize = (random: Random, node: Node, unit: "items" | "entries", depth: number): number => {
  const low = fewest(node, `at-least-${unit}`);
  return Math.min(between(random, low, low + (depth < 2 && random() < 0.15 ? LONG_LIST : 3)), most(node, `at-most-${unit}`));
};

const randomNode = (ctx: Ctx, typed: Typed, random: Random, depth: number): ValueModel | undefined => inType(typed, () => randomFresh(ctx, typed, random, depth));

const randomFresh = (ctx: Ctx, typed: Typed, random: Random, depth: number): ValueModel | undefined => {
  const node = depth > DEPTH ? undefined : resolve(ctx, typed);
  if (node === undefined) return undefined;
  const { shape } = node;
  if ("kind" in shape) {
    if (shape.kind === "decimal") return randomDecimal(node, random);
    if (shape.kind === "string") return randomString(ctx, node, random);
    return flagOf(pick(random, booleanValues(node)));
  }
  if ("properties" in shape) return objectOf(shape.properties, (child, required) => (!required && random() < 0.5 ? undefined : (randomNode(ctx, child, random, depth + 1) ?? sampleIn(ctx, child, depth + 1))));
  if ("items" in shape) {
    const count = randomSize(random, node, "items", depth);
    const items = Array.from({ length: count }, () => randomNode(ctx, shape.items, random, depth + 1));
    return items.includes(undefined) ? undefined : { list: items as ValueModel[] };
  }
  if ("keys" in shape) {
    const count = randomSize(random, node, "entries", depth);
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
  return variant === undefined ? undefined : variantOf(shape.tag, variant[0], randomNode(ctx, variant[1], random, depth + 1));
};

type Leaf = "decimal" | "string";

const leavesOf = (value: ValueModel): ValueModel[] => ("decimal" in value || "string" in value ? [value] : partsOf(value).flatMap(leavesOf));

interface Seeds {
  inputs: ValueModel[];
  leaves: Record<Leaf, ValueModel[]>;
}

const changedLeaf = (ctx: Ctx, typed: Typed, node: Node, kind: string, value: ValueModel, seeds: Seeds, random: Random, depth: number): ValueModel | undefined => {
  const part = random();
  if (part < 0.35 && (kind === "decimal" || kind === "string")) return pick(random, seeds.leaves[kind]);
  if (part < 0.65) return pick(random, poolOf(ctx, typed, depth));
  if (part < 0.85 && "string" in value) return { string: changedText(value.string, random) };
  if (part < 0.85 && "decimal" in value) return { decimal: (random() < 0.5 ? Dec.parse(value.decimal).plus(stepOf(node)) : Dec.parse(value.decimal).minus(stepOf(node))).toString() };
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
