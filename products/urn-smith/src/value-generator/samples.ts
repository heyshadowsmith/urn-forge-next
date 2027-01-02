import type { RuleUseModel, ValueModel } from "../model/model.ts";
import { CORE_RULE as RULE } from "../model/parts.ts";
import { decimalEdges, decimalHolds, decimalSample, decimalValues, FAR, numberOf } from "./decimal-values.ts";
import { Dec } from "./decimals.ts";
import { accepts, choicesOf, countOf, type Ctx, DEPTH, type Edge, edgeOf, fewest, flagOf, inChoices, inType, listOf, most, type Node, ownRules, type Path, refusesAt, remembered, resolve, sameValue, textOf, textsIn, type Typed, unique, uses } from "./nodes.ts";
import { goodStrings, lengthOf, stringEdges, stringValues } from "./text-values.ts";

export type Patch = [string, ValueModel | undefined][];

const POOL = 8;
const SEARCH = 1500;

export const booleanValues = (node: Node): boolean[] => [true, false].filter((value) => inChoices(node, { boolean: value }));

const booleanEdges = (node: Node): Edge[] => {
  const [sample] = booleanValues(node);
  return uses(node, "one-of-choices").flatMap((use) => {
    const outside = [true, false].find((value) => !listOf(use.arguments["choices"]).some((choice) => sameValue(choice, { boolean: value })));
    return edgeOf(use.rule, [], flagOf(sample), flagOf(outside));
  });
};

const valuesOf = (ctx: Ctx, typed: Typed, count: number, distinct: boolean, depth: number): ValueModel[] | undefined => {
  if (count === 0) return [];
  if (depth > DEPTH) return undefined;
  const node = resolve(ctx, typed);
  if (node === undefined) return undefined;
  const { shape } = node;
  const sample = sampleNode(ctx, node, depth);
  if (sample === undefined) return undefined;
  if (!distinct || count === 1) return Array.from({ length: count }, () => sample);
  if (ownRules(node).length > 0) {
    const found = unique([sample, ...candidatesOf(ctx, node, sample, depth)]).filter((value) => accepts(ctx, node, value));
    return found.length >= count ? found.slice(0, count) : undefined;
  }
  if ("kind" in shape) {
    if (shape.kind === "decimal") return decimalValues(node, count)?.map((value) => ({ decimal: value.toString() }));
    if (shape.kind === "string") return stringValues(node, count)?.map((value) => ({ string: value }));
    const values = booleanValues(node);
    return values.length >= count ? values.slice(0, count).map((value) => ({ boolean: value })) : undefined;
  }
  if (!("map" in sample)) return undefined;
  if ("properties" in shape) {
    for (const [name, child] of shape.properties) {
      if (!(name in sample.map)) continue;
      const values = valuesOf(ctx, child, count, true, depth + 1);
      if (values !== undefined) return values.map((value) => ({ map: { ...sample.map, [name]: value } }));
    }
  }
  return undefined;
};

export const sampleNode = (ctx: Ctx, node: Node, depth: number): ValueModel | undefined =>
  depth > DEPTH ? undefined : remembered(ctx, `sample ${JSON.stringify(node.source)}`, () => inType(node.source, () => sampleFresh(ctx, node, depth)));

const sampleFresh = (ctx: Ctx, node: Node, depth: number): ValueModel | undefined => {
  const raw = rawSample(ctx, node, depth);
  if (raw === undefined || ownRules(node).length === 0) return raw;
  if (accepts(ctx, node, raw)) return raw;
  return candidatesOf(ctx, node, raw, depth).find((value) => accepts(ctx, node, value)) ?? shapesOf(ctx, node, depth)[0];
};

const MOST_OPTIONAL = 6;

const subsetsOf = <T>(items: T[]): T[][] => items.reduce<T[][]>((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]);

export const shapesOf = (ctx: Ctx, node: Node, depth: number): ValueModel[] => remembered(ctx, `shapes ${JSON.stringify(node.source)}`, () => inType(node.source, () => shapesFresh(ctx, node, depth)));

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

const mapWith = (keys: ValueModel[] | undefined, value: ValueModel): ValueModel | undefined => (keys === undefined ? undefined : { map: Object.fromEntries(keys.flatMap(textsIn).map((key) => [key, value])) });

export const objectOf = (properties: [string, Typed, boolean][], make: (child: Typed, required: boolean) => ValueModel | undefined): ValueModel | undefined => {
  const entries: [string, ValueModel][] = [];
  for (const [name, child, required] of properties) {
    const value = make(child, required);
    if (value !== undefined) entries.push([name, value]);
    else if (required) return undefined;
  }
  return { map: Object.fromEntries(entries) };
};

export const variantOf = (tag: string, name: string, value: ValueModel | undefined): ValueModel | undefined => (value !== undefined && "map" in value ? { map: { [tag]: { string: name }, ...value.map } } : undefined);

const rawSample = (ctx: Ctx, node: Node, depth: number): ValueModel | undefined => {
  const { shape } = node;
  if ("kind" in shape) {
    if (shape.kind === "decimal") return numberOf(decimalSample(node));
    return shape.kind === "string" ? textOf(stringValues(node, 1)?.[0]) : flagOf(booleanValues(node)[0]);
  }
  if ("properties" in shape) return objectOf(shape.properties, (child) => sampleOf(ctx, child, depth + 1));
  if ("items" in shape) {
    const items = valuesOf(ctx, shape.items, fewest(node, "at-least-items"), uses(node, "distinct-items").length > 0, depth + 1);
    return items === undefined || items.length > most(node, "at-most-items") ? undefined : { list: items };
  }
  if ("keys" in shape) {
    const count = fewest(node, "at-least-entries");
    if (count > most(node, "at-most-entries")) return undefined;
    const keys = valuesOf(ctx, shape.keys, count, true, depth + 1);
    if (count === 0) return { map: {} };
    const value = sampleOf(ctx, shape.values, depth + 1);
    return value === undefined ? undefined : mapWith(keys, value);
  }
  for (const [name, variant] of shape.variants) {
    const value = sampleOf(ctx, variant, depth + 1);
    if (value !== undefined) return variantOf(shape.tag, name, value);
  }
  return undefined;
};

export function sampleOf(ctx: Ctx, typed: Typed, depth: number): ValueModel | undefined {
  const node = resolve(ctx, typed);
  return node === undefined ? undefined : sampleNode(ctx, node, depth);
}

const wrap = (edges: Edge[], into: (value: ValueModel) => ValueModel, path: (edge: Edge) => Path): Edge[] =>
  edges.flatMap((edge) => edgeOf(edge.rule, path(edge), into(edge.accepted), edge.refused === undefined ? undefined : into(edge.refused)));

const MOST_TRIED = 1000;

const mostSized = (rule: string, count: number, low: number, make: (count: number) => ValueModel | undefined): Edge[] =>
  count > Math.max(low, MOST_TRIED) ? edgeOf(rule, [], make(Math.max(low, MOST_TRIED)), undefined) : edgeOf(rule, [], make(count), make(count + 1));

const sizeEdges = (node: Node, unit: "items" | "entries", make: (count: number) => ValueModel | undefined, other: (use: RuleUseModel) => Edge[] = () => []): Edge[] => {
  const [low, high] = [fewest(node, `at-least-${unit}`), most(node, `at-most-${unit}`)];
  return node.rules.flatMap((use) => {
    const count = countOf(use.arguments["count"]) ?? 0;
    if (use.rule === `${RULE}at-least-${unit}`) return count <= high ? edgeOf(use.rule, [], make(count), count === 0 ? undefined : make(count - 1)) : [];
    if (use.rule === `${RULE}at-most-${unit}`) return count >= low ? mostSized(use.rule, count, low, make) : [];
    return other(use);
  });
};

const listEdges = (ctx: Ctx, node: Node, items: Typed, sample: ValueModel[], depth: number): Edge[] => {
  const listsOf = (count: number, distinct: boolean): ValueModel[] | undefined => valuesOf(ctx, items, count, distinct, depth + 1);
  const list = (count: number): ValueModel | undefined => {
    const values = listsOf(count, uses(node, "distinct-items").length > 0);
    return values === undefined ? undefined : { list: values };
  };
  const own = sizeEdges(node, "items", list, ({ rule }) => {
    const size = Math.max(2, fewest(node, "at-least-items"));
    const values = rule !== `${RULE}distinct-items` || size > most(node, "at-most-items") ? undefined : listsOf(size, true);
    return values === undefined ? [] : edgeOf(rule, [1], { list: values }, { list: [values[0]!, ...values.slice(0, -1)] });
  });
  const base = sample.length > 0 ? sample : most(node, "at-most-items") >= 1 ? (listsOf(1, false) ?? []) : [];
  if (base.length === 0) return own;
  return [...own, ...wrap(edgesAt(ctx, items, depth + 1), (value) => ({ list: [value, ...base.slice(1)] }), (edge) => [0, ...edge.path])];
};

const mapEdges = (ctx: Ctx, node: Node, keys: Typed, values: Typed, sample: Record<string, ValueModel>, depth: number): Edge[] => {
  const value = sampleOf(ctx, values, depth + 1);
  if (value === undefined) return [];
  const own = sizeEdges(node, "entries", (count) => mapWith(valuesOf(ctx, keys, count, true, depth + 1), value));
  const first = Object.keys(sample)[0] ?? (most(node, "at-most-entries") >= 1 ? (valuesOf(ctx, keys, 1, false, depth + 1)?.[0] as { string: string } | undefined)?.string : undefined);
  if (first === undefined) return own;
  const rest = Object.fromEntries(Object.entries(sample).filter(([key]) => key !== first));
  const keyOf = (key: ValueModel): string => ("string" in key ? key.string : "");
  const under = (key: ValueModel): ValueModel => ({ map: { ...rest, [keyOf(key)]: sample[first] ?? value } });
  const keyEdges = wrap(edgesAt(ctx, keys, depth + 1), under, (edge) => [keyOf(edge.refused ?? edge.accepted), ...edge.path]);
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
    wrap(edgesAt(ctx, variant, depth + 1), (value) => variantOf(tag, name, value) ?? value, (edge) => edge.path),
  );
};

export const holds = (ctx: Ctx, node: Node, edge: Edge): boolean => accepts(ctx, node, edge.accepted) && (edge.refused === undefined || refusesAt(ctx, node, edge.refused, edge.rule, edge.path) !== undefined);

const repaired = (ctx: Ctx, node: Node, edge: Edge, depth: number): Edge | undefined => {
  if (holds(ctx, node, edge)) return edge;
  if (!("map" in edge.accepted)) return undefined;
  const [first] = edge.path;
  const patches = patchesOf(ctx, node, edge.accepted.map, depth, typeof first === "string" ? first : undefined);
  return patches.flatMap((patch) => wrap([edge], (value) => patched(value, patch), ({ path }) => path)).find((tried) => holds(ctx, node, tried));
};

const ownRuleEdges = (ctx: Ctx, node: Node, sample: ValueModel, depth: number): Edge[] => {
  const candidates = candidatesOf(ctx, node, sample, depth);
  return ownRules(node).flatMap((use) => {
    const refused = candidates.find((value) => refusesAt(ctx, node, value, use.rule, []) === "only") ?? candidates.find((value) => refusesAt(ctx, node, value, use.rule, []) !== undefined);
    return edgeOf(use.rule, [], sample, refused);
  });
};

export const edgesAt = (ctx: Ctx, typed: Typed, depth: number): Edge[] => (depth > DEPTH ? [] : remembered(ctx, `edges ${JSON.stringify(typed)}`, () => inType(typed, () => edgesFresh(ctx, typed, depth))));

const edgesFresh = (ctx: Ctx, typed: Typed, depth: number): Edge[] => {
  const node = resolve(ctx, typed);
  if (node === undefined) return [];
  const sample = sampleNode(ctx, node, depth);
  if (sample === undefined) return [];
  const edges = shapeEdges(ctx, node, sample, depth);
  if (ownRules(node).length === 0) return edges;
  return [...ownRuleEdges(ctx, node, sample, depth), ...edges.flatMap((edge) => repaired(ctx, node, edge, depth) ?? [])];
};

export const poolOf = (ctx: Ctx, typed: Typed, depth: number): ValueModel[] => (depth > DEPTH ? [] : remembered(ctx, `pool ${JSON.stringify(typed)}`, () => inType(typed, () => poolFresh(ctx, typed, depth))));

const poolFresh = (ctx: Ctx, typed: Typed, depth: number): ValueModel[] => {
  const node = resolve(ctx, typed);
  if (node === undefined) return [];
  const sample = sampleNode(ctx, node, depth);
  const edges = sample === undefined ? [] : shapeEdges(ctx, node, sample, depth).map((edge) => edge.accepted);
  const shapes = shapesOf(ctx, node, depth);
  return unique([...(sample === undefined ? [] : [sample]), ...shapes, ...edges, ...leafValues(node), ...(valuesOf(ctx, typed, 3, true, depth) ?? [])]).slice(0, POOL + shapes.length);
};

export const patched = (value: ValueModel, patch: Patch): ValueModel => {
  if (!("map" in value)) return value;
  const entries = Object.entries({ ...value.map, ...Object.fromEntries(patch) });
  return { map: Object.fromEntries(entries.flatMap(([name, next]) => (next === undefined ? [] : [[name, next] as const]))) };
};

const leafValues = (node: Node): ValueModel[] => {
  const { shape } = node;
  if (!("kind" in shape)) return [];
  if (shape.kind === "decimal") return (decimalValues(node, 1) ?? []).concat(decimalValues(node, POOL) ?? []).map((value) => ({ decimal: value.toString() }));
  if (shape.kind === "string") return goodStrings(node, lengthOf(node)).slice(0, POOL).map((value) => ({ string: value }));
  return booleanValues(node).map((value) => ({ boolean: value }));
};

const farValues = (node: Node): ValueModel[] => {
  const { shape } = node;
  if (!("kind" in shape) || shape.kind !== "decimal") return [];
  return FAR.flatMap((units) => [units, -units]).flatMap((units) => (decimalHolds(node, new Dec(units, 0)) ? [{ decimal: String(units) }] : []));
};

export const candidatesOf = (ctx: Ctx, node: Node, sample: ValueModel, depth: number): ValueModel[] => {
  const { shape } = node;
  if ("map" in sample && "properties" in shape) return patchesOf(ctx, node, sample.map, depth).map((patch) => patched(sample, patch));
  if ("items" in shape) {
    const pool = poolOf(ctx, shape.items, depth + 1);
    const lists = [[], ...pool.map((item) => [item]), ...pool.flatMap((left) => pool.map((right) => [left, right]))];
    return lists.map((list) => ({ list })).slice(0, SEARCH);
  }
  if ("keys" in shape) {
    const keys = poolOf(ctx, shape.keys, depth + 1).flatMap(textsIn);
    const values = poolOf(ctx, shape.values, depth + 1);
    const maps = [{}, ...keys.flatMap((key) => values.map((value) => ({ [key]: value }))), ...keys.flatMap((left) => keys.filter((right) => right !== left).map((right) => ({ [left]: values[0] as ValueModel, [right]: values[0] as ValueModel })))];
    return values.length === 0 ? [] : maps.map((map) => ({ map })).slice(0, SEARCH);
  }
  return [...leafValues(node), ...farValues(node)];
};

export const patchesOf = (ctx: Ctx, node: Node, map: Record<string, ValueModel>, depth: number, skip?: string): Patch[] => {
  const { shape } = node;
  if (!("properties" in shape)) return [];
  const properties = shape.properties.filter(([name]) => name !== skip);
  const choices = properties.map(([name, child, required]): [string, (ValueModel | undefined)[]] => {
    const current = map[name];
    const pool = poolOf(ctx, child, depth + 1).filter((value) => current === undefined || !sameValue(value, current));
    return [name, [...pool, ...(required || current === undefined ? [] : [undefined])]];
  });
  const pairs: Patch[] = [];
  for (const [index, [left, leftValues]] of choices.entries()) {
    for (const [right, rightValues] of choices.slice(index + 1)) {
      if (pairs.length < SEARCH) for (const leftValue of leftValues) for (const rightValue of rightValues) pairs.push([[left, leftValue], [right, rightValue]]);
    }
  }
  return [...choices.flatMap(([name, values]) => values.map((value): Patch => [[name, value]])), ...pairs.slice(0, SEARCH)];
};
