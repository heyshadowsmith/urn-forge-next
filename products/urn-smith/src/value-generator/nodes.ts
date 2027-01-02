import { cachedIn } from "../cached.ts";
import type { DefinitionModel, RuleUseModel, TypeModel, ValueModel } from "../model/model.ts";
import { definitionOf, filled, type Models } from "../model/find.ts";
import { CORE, CORE_RULE as RULE } from "../model/parts.ts";
import { tick, timed } from "./budget.ts";
import { Dec } from "./decimals.ts";

export interface Edge {
  rule: string;
  path: (string | number)[];
  accepted: ValueModel;
  refused?: ValueModel;
}

export type Checker = (type: TypeModel, value: ValueModel) => { rule: string; path: (string | number)[] }[] | undefined;

export type Path = (string | number)[];

export const KNOWN = new Set(
  ["one-of-choices", "at-least-bound", "more-than-bound", "at-most-bound", "less-than-bound", "at-most-fraction-digits", "multiple-of-factor", "at-least-characters", "at-most-characters", "matches-pattern", "standard-format", "at-least-items", "at-most-items", "distinct-items", "at-least-entries", "at-most-entries", "required-properties"].map(
    (name) => `${RULE}${name}`,
  ),
);

export const DEPTH = 8;

export interface Typed {
  type: TypeModel;
  env: Record<string, Typed>;
}

type Shape =
  | { kind: "boolean" | "decimal" | "string" }
  | { properties: [string, Typed, boolean][] }
  | { items: Typed }
  | { keys: Typed; values: Typed }
  | { variants: [string, Typed][]; tag: string };

export interface Node {
  shape: Shape;
  rules: RuleUseModel[];
  source: Typed;
}

export interface Ctx {
  models: Models;
  checker: Checker | undefined;
  memo: Map<string, unknown>;
}

export const remembered = <T>(ctx: Ctx, key: string, make: () => T): T => {
  tick();
  return cachedIn(ctx.memo, key, make) as T;
};

export const inType = <T>({ type }: Typed, make: () => T): T => ("ref" in type && !type.ref.startsWith(`${CORE}:`) ? timed(type.ref, make) : make());

export const decimalOf = (value: ValueModel | undefined): Dec | undefined => (value !== undefined && "decimal" in value ? Dec.parse(value.decimal) : undefined);

export const countOf = (value: ValueModel | undefined): number | undefined => {
  const found = decimalOf(value);
  return found === undefined ? undefined : Number(found.unitsAt(0));
};

export const listOf = (value: ValueModel | undefined): ValueModel[] => (value !== undefined && "list" in value ? value.list : []);

export const textsIn = (value: ValueModel | undefined): string[] => (value !== undefined && "string" in value ? [value.string] : []);

const shapeOf = (definition: DefinitionModel, env: Record<string, Typed>): Shape | undefined => {
  const typed = (type: TypeModel): Typed => ({ type, env });
  if (definition.properties !== undefined) return { properties: Object.entries(definition.properties).map(([name, property]) => [name, typed(property.type), property.required]) };
  if (definition.items !== undefined) return { items: typed(definition.items) };
  if (definition.values !== undefined) return { keys: typed(definition.keys ?? { kind: "string" }), values: typed(definition.values) };
  if (definition.variants !== undefined && definition.tag !== undefined) return { variants: Object.entries(definition.variants).map(([name, variant]) => [name, typed(variant.type)]), tag: definition.tag };
  return definition.kind === "boolean" || definition.kind === "decimal" || definition.kind === "string" ? { kind: definition.kind } : undefined;
};

export const resolve = (ctx: Ctx, typed: Typed): Node | undefined => remembered(ctx, `resolve ${JSON.stringify(typed)}`, () => resolveShape(ctx, typed));

const resolveShape = (ctx: Ctx, source: Typed): Node | undefined => {
  const { type, env } = source;
  if ("kind" in type) return { shape: { kind: type.kind }, rules: [], source };
  if ("parameter" in type) {
    const given = env[type.parameter];
    return given === undefined ? undefined : resolve(ctx, given);
  }
  const definition = definitionOf(ctx.models, type);
  if (definition === undefined) return undefined;
  const inner = Object.fromEntries(Object.entries(type.arguments).map(([name, argument]) => [name, { type: argument, env }]));
  if (definition.narrows !== undefined) {
    const narrowed = resolve(ctx, { type: definition.narrows, env: inner });
    return narrowed === undefined ? undefined : { shape: narrowed.shape, rules: [...narrowed.rules, ...definition.rules], source };
  }
  const shape = shapeOf(definition, inner);
  return shape === undefined ? undefined : { shape, rules: definition.rules, source };
};

export const uses = (node: Node, name: string): RuleUseModel[] => node.rules.filter((use) => use.rule === `${RULE}${name}`);

const countsOf = (node: Node, name: string): number[] => uses(node, name).flatMap((use) => countOf(use.arguments["count"]) ?? []);

export const fewest = (node: Node, name: string): number => Math.max(0, ...countsOf(node, name));

export const most = (node: Node, name: string): number => Math.min(...countsOf(node, name));

export const choicesOf = (node: Node): ValueModel[][] => uses(node, "one-of-choices").map((use) => listOf(use.arguments["choices"]));

export const sameValue = (left: ValueModel, right: ValueModel): boolean => identityOf(left) === identityOf(right);

export const inChoices = (node: Node, value: ValueModel): boolean => choicesOf(node).every((choices) => choices.some((choice) => sameValue(choice, value)));

export const ownRules = (node: Node): RuleUseModel[] => node.rules.filter((use) => !KNOWN.has(use.rule));

export const closed = ({ type, env }: Typed): TypeModel => filled(type, Object.fromEntries(Object.entries(env).map(([name, given]) => [name, closed(given)])));

const LARGE = 500;

export const partsOf = (value: ValueModel): ValueModel[] => ("list" in value ? value.list : "map" in value ? Object.values(value.map) : []);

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

export const issuesOf = (ctx: Ctx, node: Node, value: ValueModel): { rule: string; path: Path }[] | undefined =>
  remembered(ctx, `issues ${JSON.stringify(closed(node.source))} ${JSON.stringify(value)}`, () => {
    try {
      return inType(largestIn(ctx, node.source, value), () => ctx.checker?.(closed(node.source), value));
    } catch {
      return undefined;
    }
  });

export const accepts = (ctx: Ctx, node: Node, value: ValueModel): boolean => issuesOf(ctx, node, value)?.length === 0;

const samePath = (left: Path, right: Path): boolean => left.length === right.length && left.every((step, index) => step === right[index]);

export const refusesAt = (ctx: Ctx, node: Node, value: ValueModel, rule: string, path: Path): "only" | "also" | undefined => {
  const issues = issuesOf(ctx, node, value) ?? [];
  if (!issues.some((issue) => issue.rule === rule && samePath(issue.path, path))) return undefined;
  return issues.every((issue) => issue.rule === rule) ? "only" : "also";
};

export const identityOf = (value: ValueModel): string => {
  if ("decimal" in value) return Dec.parse(value.decimal).toString();
  if ("list" in value) return `[${value.list.map(identityOf).join(",")}]`;
  if ("map" in value) return `{${Object.keys(value.map).sort().map((name) => `${JSON.stringify(name)}:${identityOf(value.map[name] as ValueModel)}`).join(",")}}`;
  return "string" in value ? JSON.stringify(value.string) : String(value.boolean);
};

export const unique = (values: ValueModel[]): ValueModel[] => [...Map.groupBy(values, identityOf).values()].map(([first]) => first!);

export const edgeOf = (rule: string, path: Path, accepted: ValueModel | undefined, refused: ValueModel | undefined): Edge[] => (accepted === undefined ? [] : [{ rule, path, accepted, ...(refused === undefined ? {} : { refused }) }]);

export const textOf = (value: string | undefined): ValueModel | undefined => (value === undefined ? undefined : { string: value });

export const flagOf = (value: boolean | undefined): ValueModel | undefined => (value === undefined ? undefined : { boolean: value });
