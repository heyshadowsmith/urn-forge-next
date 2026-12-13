import { partName } from "../emit/domain/names.ts";
import type { DefinitionIr, DomainModel, RuleUseIr, TypeIr, ValueIr } from "../model/model.ts";

export interface Edge {
  rule: string;
  path: (string | number)[];
  accepted: ValueIr;
  refused?: ValueIr;
}

type Models = Map<string, DomainModel>;
type Path = (string | number)[];

const RULE = "urn:urn-forge:core:rule:";
const KNOWN = new Set(
  ["enum", "minimum", "exclusive-minimum", "maximum", "exclusive-maximum", "scale", "multiple-of", "min-length", "max-length", "min-items", "max-items", "unique-items", "min-entries", "max-entries", "required"].map(
    (name) => `${RULE}${name}`,
  ),
);
const DEPTH = 8;

interface Typed {
  type: TypeIr;
  env: Record<string, Typed>;
}

type Shape =
  | { kind: "boolean" | "decimal" | "string" }
  | { properties: [string, Typed, boolean][] }
  | { items: Typed }
  | { keys: Typed; values: Typed }
  | { variants: [string, Typed][]; tag?: string };

interface Node {
  shape: Shape;
  rules: RuleUseIr[];
}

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

const decimalOf = (value: ValueIr | undefined): Dec | undefined => (value !== undefined && "decimal" in value ? dec(value.decimal) : undefined);

const countOf = (value: ValueIr | undefined): number | undefined => {
  const found = decimalOf(value);
  return found === undefined ? undefined : Number(at(found, 0));
};

const listOf = (value: ValueIr | undefined): ValueIr[] => (value !== undefined && "list" in value ? value.list : []);

const lookup = (models: Models, urn: string): DefinitionIr | undefined => {
  const part = partName(urn);
  return models.get(part.contract)?.definitions[part.name];
};

const shapeOf = (definition: DefinitionIr, env: Record<string, Typed>): Shape | undefined => {
  const typed = (type: TypeIr): Typed => ({ type, env });
  if (definition.properties !== undefined) return { properties: Object.entries(definition.properties).map(([name, property]) => [name, typed(property.type), property.required]) };
  if (definition.items !== undefined) return { items: typed(definition.items) };
  if (definition.values !== undefined) return { keys: typed(definition.keys ?? { kind: "string" }), values: typed(definition.values) };
  if (definition.variants !== undefined) {
    const variants = Object.entries(definition.variants).map(([name, variant]): [string, Typed] => [name, typed(variant.type)]);
    return definition.tag === undefined ? { variants } : { variants, tag: definition.tag };
  }
  return definition.kind === "boolean" || definition.kind === "decimal" || definition.kind === "string" ? { kind: definition.kind } : undefined;
};

const resolve = (models: Models, { type, env }: Typed): Node | undefined => {
  if ("kind" in type) return { shape: { kind: type.kind }, rules: [] };
  if ("parameter" in type) {
    const given = env[type.parameter];
    return given === undefined ? undefined : resolve(models, given);
  }
  if ("list" in type) return { shape: { items: { type: type.list, env } }, rules: [] };
  if ("map" in type) return { shape: { keys: { type: { kind: "string" }, env }, values: { type: type.map, env } }, rules: [] };
  if (!("ref" in type)) return undefined;
  const definition = lookup(models, type.ref);
  if (definition === undefined) return undefined;
  const inner = Object.fromEntries(Object.entries(type.arguments).map(([name, argument]) => [name, { type: argument, env }]));
  if (definition.narrows !== undefined) {
    const narrowed = resolve(models, { type: definition.narrows, env: inner });
    return narrowed === undefined ? undefined : { shape: narrowed.shape, rules: [...narrowed.rules, ...definition.rules] };
  }
  const shape = shapeOf(definition, inner);
  return shape === undefined ? undefined : { shape, rules: definition.rules };
};

const uses = (node: Node, name: string): RuleUseIr[] => node.rules.filter((use) => use.rule === `${RULE}${name}`);

const counted = (node: Node, name: string, pick: (counts: number[]) => number): number | undefined => {
  const counts = uses(node, name).flatMap((use) => countOf(use.arguments["count"]) ?? []);
  return counts.length === 0 ? undefined : pick(counts);
};

const fewest = (node: Node, name: string): number => counted(node, name, (counts) => Math.max(...counts)) ?? 0;

const most = (node: Node, name: string): number => counted(node, name, (counts) => Math.min(...counts)) ?? Number.POSITIVE_INFINITY;

const choicesOf = (node: Node): ValueIr[][] => uses(node, "enum").map((use) => listOf(use.arguments["choices"]));

const sameValue = (left: ValueIr, right: ValueIr): boolean => {
  if ("decimal" in left) return "decimal" in right && compare(dec(left.decimal), dec(right.decimal)) === 0;
  if ("list" in left) return "list" in right && left.list.length === right.list.length && left.list.every((item, index) => sameValue(item, right.list[index] as ValueIr));
  if ("map" in left) {
    if (!("map" in right)) return false;
    const keys = Object.keys(left.map);
    return keys.length === Object.keys(right.map).length && keys.every((key) => key in right.map && sameValue(left.map[key] as ValueIr, right.map[key] as ValueIr));
  }
  if ("string" in left) return "string" in right && left.string === right.string;
  return "boolean" in right && left.boolean === right.boolean;
};

const inChoices = (node: Node, value: ValueIr): boolean => choicesOf(node).every((choices) => choices.some((choice) => sameValue(choice, value)));

const known = (node: Node): boolean => node.rules.every((use) => KNOWN.has(use.rule));

interface Bound {
  rule: string;
  bound: Dec;
}

const boundsOf = (node: Node, name: string): Bound[] => uses(node, name).flatMap((use) => {
  const bound = decimalOf(use.arguments["bound"]);
  return bound === undefined ? [] : [{ rule: use.rule, bound }];
});

const stepOf = (node: Node): Dec => {
  const factors = uses(node, "multiple-of").flatMap((use) => decimalOf(use.arguments["factor"]) ?? []);
  const scales = uses(node, "scale").flatMap((use) => countOf(use.arguments["digits"]) ?? []);
  const scale = scales.length === 0 ? undefined : unit(Math.min(...scales));
  if (factors.length > 0) return [...factors, ...(scale === undefined ? [] : [scale])].reduce(lcm);
  if (scale !== undefined) return scale;
  const bounds = ["minimum", "exclusive-minimum", "maximum", "exclusive-maximum"].flatMap((name) => boundsOf(node, name).map(({ bound }) => bound));
  const choices = choicesOf(node).flat().flatMap((choice) => decimalOf(choice) ?? []);
  return unit(Math.max(0, ...[...bounds, ...choices].map(digitsOf)));
};

const decimalHolds = (node: Node, value: Dec, except?: string): boolean =>
  node.rules.every((use) => {
    if (use.rule === except) return true;
    const bound = decimalOf(use.arguments["bound"]);
    switch (use.rule) {
      case `${RULE}minimum`:
        return bound !== undefined && compare(value, bound) >= 0;
      case `${RULE}exclusive-minimum`:
        return bound !== undefined && compare(value, bound) > 0;
      case `${RULE}maximum`:
        return bound !== undefined && compare(value, bound) <= 0;
      case `${RULE}exclusive-maximum`:
        return bound !== undefined && compare(value, bound) < 0;
      case `${RULE}scale`:
        return digitsOf(value) <= (countOf(use.arguments["digits"]) ?? 0);
      case `${RULE}multiple-of`: {
        const factor = decimalOf(use.arguments["factor"]);
        return factor !== undefined && isMultiple(value, factor);
      }
      case `${RULE}enum`:
        return listOf(use.arguments["choices"]).some((choice) => sameValue(choice, { decimal: text(value) }));
      default:
        return false;
    }
  });

const decimalSample = (node: Node): Dec | undefined => {
  const step = stepOf(node);
  const choices = choicesOf(node).flat().flatMap((choice) => decimalOf(choice) ?? []);
  const lows = [...boundsOf(node, "minimum"), ...boundsOf(node, "exclusive-minimum")].map(({ bound }) => ceilTo(bound, step));
  const highs = [...boundsOf(node, "maximum"), ...boundsOf(node, "exclusive-maximum")].map(({ bound }) => floorTo(bound, step));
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

const decimalEdge = (node: Node, use: RuleUseIr, accepted: Dec | undefined, refused: Dec | undefined): Edge[] =>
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
      case `${RULE}minimum`:
        return lowest === undefined || bound === undefined ? [] : decimalEdge(node, use, lowest, compare(highest ?? bound, bound) < 0 ? highest : minus(bound, step));
      case `${RULE}exclusive-minimum`:
        return highest === undefined ? [] : decimalEdge(node, use, add(highest, step), highest);
      case `${RULE}maximum`:
        return highest === undefined ? [] : decimalEdge(node, use, highest, add(highest, step));
      case `${RULE}exclusive-maximum`:
        return lowest === undefined ? [] : decimalEdge(node, use, minus(lowest, step), lowest);
      case `${RULE}scale`: {
        const digits = countOf(use.arguments["digits"]) ?? 0;
        const finer = add(sample, unit(digits));
        return decimalEdge(node, use, decimalHolds(node, finer) ? finer : sample, add(sample, unit(digits + 1)));
      }
      case `${RULE}multiple-of`: {
        const factor = decimalOf(use.arguments["factor"]);
        if (factor === undefined) return [];
        const small = unit(digitsOf(factor));
        const off = isMultiple(small, factor) ? unit(digitsOf(factor) + 1) : small;
        const up = add(sample, off);
        return decimalEdge(node, use, sample, decimalHolds(node, up, use.rule) ? up : minus(sample, off));
      }
      case `${RULE}enum`: {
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

const stringHolds = (node: Node, value: string): boolean => codePoints(value) >= fewest(node, "min-length") && codePoints(value) <= most(node, "max-length") && inChoices(node, { string: value });

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const stringValues = (node: Node, count: number): string[] | undefined => {
  const choices = choicesOf(node);
  if (choices.length > 0) {
    const found = choices.flat().flatMap((choice) => ("string" in choice && stringHolds(node, choice.string) ? [choice.string] : []));
    const unique = [...new Set(found)];
    return unique.length >= count ? unique.slice(0, count) : undefined;
  }
  const length = Math.min(Math.max(1, fewest(node, "min-length")), most(node, "max-length"));
  if (length === 0) return count <= 1 ? [""] : undefined;
  if (count > LETTERS.length) return undefined;
  return [...LETTERS.slice(0, count)].map((letter) => `${letter}${"a".repeat(length - 1)}`);
};

const stringEdges = (node: Node): Edge[] => {
  const sample = stringValues(node, 1)?.[0];
  if (sample === undefined) return [];
  return node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    const pair = (accepted: string, refused: string | undefined): Edge[] =>
      stringHolds(node, accepted) ? [{ rule: use.rule, path: [], accepted: { string: accepted }, ...(refused === undefined ? {} : { refused: { string: refused } }) }] : [];
    switch (use.rule) {
      case `${RULE}min-length`:
        return pair("a".repeat(count), count > 0 ? "a".repeat(count - 1) : undefined);
      case `${RULE}max-length`:
        return pair("a".repeat(count), "a".repeat(count + 1));
      case `${RULE}enum`: {
        const choices = listOf(use.arguments["choices"]);
        const length = Math.min(Math.max(1, fewest(node, "min-length")), most(node, "max-length"));
        const outside = [...LETTERS].map((letter) => `${letter}${"a".repeat(length - 1)}`).find((value) => !choices.some((choice) => sameValue(choice, { string: value })));
        return pair(sample, outside);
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
  return uses(node, "enum").map((use) => {
    const outside = [true, false].find((value) => !listOf(use.arguments["choices"]).some((choice) => sameValue(choice, { boolean: value })));
    return { rule: use.rule, path: [], accepted: { boolean: sample }, ...(outside === undefined ? {} : { refused: { boolean: outside } }) };
  });
};

const valuesOf = (models: Models, typed: Typed, count: number, distinct: boolean, depth: number): ValueIr[] | undefined => {
  if (count === 0) return [];
  if (depth > DEPTH) return undefined;
  const node = resolve(models, typed);
  if (node === undefined || !known(node)) return undefined;
  const { shape } = node;
  if (!distinct || count === 1) {
    const one = sampleNode(models, node, depth);
    return one === undefined ? undefined : Array.from({ length: count }, () => one);
  }
  if ("kind" in shape) {
    if (shape.kind === "decimal") return decimalValues(node, count)?.map((value) => ({ decimal: text(value) }));
    if (shape.kind === "string") return stringValues(node, count)?.map((value) => ({ string: value }));
    const values = booleanValues(node);
    return values.length >= count ? values.slice(0, count).map((value) => ({ boolean: value })) : undefined;
  }
  const sample = sampleNode(models, node, depth);
  if (sample === undefined || !("map" in sample)) return undefined;
  if ("properties" in shape) {
    for (const [name, child] of shape.properties) {
      if (!(name in sample.map)) continue;
      const values = valuesOf(models, child, count, true, depth + 1);
      if (values !== undefined) return values.map((value) => ({ map: { ...sample.map, [name]: value } }));
    }
  }
  return undefined;
};

const sampleNode = (models: Models, node: Node, depth: number): ValueIr | undefined => {
  if (depth > DEPTH || !known(node)) return undefined;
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
    const entries: [string, ValueIr][] = [];
    for (const [name, child, required] of shape.properties) {
      const value = sampleOf(models, child.type, child.env, depth + 1);
      if (value !== undefined) entries.push([name, value]);
      else if (required) return undefined;
    }
    return { map: Object.fromEntries(entries) };
  }
  if ("items" in shape) {
    const items = valuesOf(models, shape.items, fewest(node, "min-items"), uses(node, "unique-items").length > 0, depth + 1);
    return items === undefined || items.length > most(node, "max-items") ? undefined : { list: items };
  }
  if ("keys" in shape) {
    const count = fewest(node, "min-entries");
    if (count > most(node, "max-entries")) return undefined;
    const keys = valuesOf(models, shape.keys, count, true, depth + 1);
    const value = count === 0 ? undefined : sampleOf(models, shape.values.type, shape.values.env, depth + 1);
    if (keys === undefined || (count > 0 && value === undefined)) return undefined;
    return { map: Object.fromEntries(keys.flatMap((key) => ("string" in key && value !== undefined ? [[key.string, value]] : []))) };
  }
  for (const [name, variant] of shape.variants) {
    const value = sampleOf(models, variant.type, variant.env, depth + 1);
    if (value === undefined) continue;
    if (shape.tag === undefined) return value;
    return "map" in value ? { map: { [shape.tag]: { string: name }, ...value.map } } : undefined;
  }
  return undefined;
};

function sampleOf(models: Models, type: TypeIr, env: Record<string, Typed> = {}, depth = 0): ValueIr | undefined {
  const node = resolve(models, { type, env });
  return node === undefined ? undefined : sampleNode(models, node, depth);
}

const wrap = (edges: Edge[], into: (value: ValueIr) => ValueIr, path: (edge: Edge) => Path): Edge[] =>
  edges.map((edge) => ({ rule: edge.rule, path: path(edge), accepted: into(edge.accepted), ...(edge.refused === undefined ? {} : { refused: into(edge.refused) }) }));

const sized = (rule: string, path: Path, accepted: ValueIr | undefined, refused: ValueIr | undefined): Edge[] => (accepted === undefined ? [] : [{ rule, path, accepted, ...(refused === undefined ? {} : { refused }) }]);

const listEdges = (models: Models, node: Node, items: Typed, sample: ValueIr[], depth: number): Edge[] => {
  const unique = uses(node, "unique-items").length > 0;
  const list = (count: number): ValueIr | undefined => {
    const values = count < 0 ? undefined : valuesOf(models, items, count, unique, depth + 1);
    return values === undefined ? undefined : { list: values };
  };
  const own = node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    switch (use.rule) {
      case `${RULE}min-items`:
        return count <= most(node, "max-items") ? sized(use.rule, [], list(count), list(count - 1)) : [];
      case `${RULE}max-items`:
        return count >= fewest(node, "min-items") ? sized(use.rule, [], list(count), list(count + 1)) : [];
      case `${RULE}unique-items`: {
        const size = Math.max(2, fewest(node, "min-items"));
        if (size > most(node, "max-items")) return [];
        const values = valuesOf(models, items, size, true, depth + 1);
        const [first] = values ?? [];
        return values === undefined || first === undefined ? [] : sized(use.rule, [], { list: values }, { list: [first, ...values.slice(0, -1)] });
      }
      default:
        return [];
    }
  });
  const base = sample.length > 0 ? sample : most(node, "max-items") >= 1 ? (valuesOf(models, items, 1, false, depth + 1) ?? []) : [];
  if (base.length === 0) return own;
  return [...own, ...wrap(edgesAt(models, items, depth + 1), (value) => ({ list: [value, ...base.slice(1)] }), (edge) => [0, ...edge.path])];
};

const mapEdges = (models: Models, node: Node, keys: Typed, values: Typed, sample: Record<string, ValueIr>, depth: number): Edge[] => {
  const value = sampleOf(models, values.type, values.env, depth + 1);
  if (value === undefined) return [];
  const map = (count: number): ValueIr | undefined => {
    const found = count < 0 ? undefined : valuesOf(models, keys, count, true, depth + 1);
    return found === undefined ? undefined : { map: Object.fromEntries(found.flatMap((key) => ("string" in key ? [[key.string, value]] : []))) };
  };
  const own = node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    switch (use.rule) {
      case `${RULE}min-entries`:
        return count <= most(node, "max-entries") ? sized(use.rule, [], map(count), map(count - 1)) : [];
      case `${RULE}max-entries`:
        return count >= fewest(node, "min-entries") ? sized(use.rule, [], map(count), map(count + 1)) : [];
      default:
        return [];
    }
  });
  const first = Object.keys(sample)[0] ?? (most(node, "max-entries") >= 1 ? (valuesOf(models, keys, 1, false, depth + 1)?.[0] as { string: string } | undefined)?.string : undefined);
  if (first === undefined) return own;
  const rest = Object.fromEntries(Object.entries(sample).filter(([key]) => key !== first));
  const keyOf = (key: ValueIr): string => ("string" in key ? key.string : "");
  const keyEdges = edgesAt(models, keys, depth + 1).map((edge) => ({
    rule: edge.rule,
    path: [keyOf(edge.refused ?? edge.accepted), ...edge.path],
    accepted: { map: { ...rest, [keyOf(edge.accepted)]: sample[first] ?? value } },
    ...(edge.refused === undefined ? {} : { refused: { map: { ...rest, [keyOf(edge.refused)]: sample[first] ?? value } } }),
  }));
  return [...own, ...keyEdges, ...wrap(edgesAt(models, values, depth + 1), (inner) => ({ map: { ...rest, [first]: inner } }), (edge) => [first, ...edge.path])];
};

const objectEdges = (models: Models, node: Node, properties: [string, Typed, boolean][], sample: Record<string, ValueIr>, depth: number): Edge[] => {
  const own = uses(node, "required").flatMap((use) =>
    listOf(use.arguments["properties"]).flatMap((name): Edge[] => {
      if (!("string" in name) || !(name.string in sample)) return [];
      return [{ rule: use.rule, path: [name.string], accepted: { map: sample }, refused: { map: Object.fromEntries(Object.entries(sample).filter(([key]) => key !== name.string)) } }];
    }),
  );
  const nested = properties.flatMap(([name, child]) => (name in sample ? wrap(edgesAt(models, child, depth + 1), (value) => ({ map: { ...sample, [name]: value } }), (edge) => [name, ...edge.path]) : []));
  return [...own, ...nested];
};

const edgesAt = (models: Models, typed: Typed, depth: number): Edge[] => {
  const node = resolve(models, typed);
  if (node === undefined || depth > DEPTH) return [];
  const sample = sampleNode(models, node, depth);
  if (sample === undefined) return [];
  const { shape } = node;
  if ("kind" in shape) return shape.kind === "decimal" ? decimalEdges(node) : shape.kind === "string" ? stringEdges(node) : booleanEdges(node);
  if ("items" in shape) return "list" in sample ? listEdges(models, node, shape.items, sample.list, depth) : [];
  if ("keys" in shape) return "map" in sample ? mapEdges(models, node, shape.keys, shape.values, sample.map, depth) : [];
  if ("properties" in shape) return "map" in sample ? objectEdges(models, node, shape.properties, sample.map, depth) : [];
  const { tag } = shape;
  return shape.variants.flatMap(([name, variant]) =>
    tag === undefined ? edgesAt(models, variant, depth + 1) : wrap(edgesAt(models, variant, depth + 1), (value) => ("map" in value ? { map: { [tag]: { string: name }, ...value.map } } : value), (edge) => edge.path),
  );
};

const publicSample = (models: Models, type: TypeIr): ValueIr | undefined => sampleOf(models, type);

export { publicSample as sampleOf };

export const edgesOf = (models: Models, type: TypeIr): Edge[] => edgesAt(models, { type, env: {} }, 0);

export const plainOf = (value: ValueIr, decimal: (text: string) => unknown): unknown => {
  if ("decimal" in value) return decimal(value.decimal);
  if ("string" in value) return value.string;
  if ("boolean" in value) return value.boolean;
  if ("list" in value) return value.list.map((item) => plainOf(item, decimal));
  return Object.fromEntries(Object.entries(value.map).map(([key, item]) => [key, plainOf(item, decimal)]));
};
