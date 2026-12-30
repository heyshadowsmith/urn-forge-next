import { Decimal } from "../contracts/runtime.ts";
import type { DefinitionModel, DomainModel, RuleUseModel, TypeModel } from "../model/model.ts";
import type { BoundFact, BoundPlace } from "./facts.ts";

const CORE_RULE = "urn:urn-smith:core:rule:";
const DEEPEST = 8;
const EACH = "*";

interface Place {
  operation: string;
  path: string[];
}

interface Chained {
  definition: string;
  use: RuleUseModel;
}

const definitionAt = (byUrn: ReadonlyMap<string, DomainModel>, urn: string): DefinitionModel | undefined => byUrn.get(urn.split(":").slice(0, 3).join(":"))?.definitions[urn.slice(urn.lastIndexOf(":") + 1)];

const filled = (type: TypeModel, given: Readonly<Record<string, TypeModel>>): TypeModel => {
  if ("parameter" in type) return given[type.parameter] ?? type;
  return "ref" in type ? { ref: type.ref, arguments: Object.fromEntries(Object.entries(type.arguments).map(([name, each]) => [name, filled(each, given)])) } : type;
};

const chainOf = (byUrn: ReadonlyMap<string, DomainModel>, type: TypeModel): Chained[] => {
  const definition = "ref" in type ? definitionAt(byUrn, type.ref) : undefined;
  if (definition === undefined) return [];
  return [...definition.rules.map((use) => ({ definition: definition.urn, use })), ...(definition.narrows === undefined ? [] : chainOf(byUrn, definition.narrows))];
};

const numberIn = ({ use }: Chained, rule: string, argument: string): Decimal | undefined => {
  const value = use.rule === `${CORE_RULE}${rule}` ? use.arguments[argument] : undefined;
  return value !== undefined && "decimal" in value ? Decimal.of(value.decimal) : undefined;
};

const fits = (chain: readonly Chained[], bound: Decimal): boolean =>
  chain.every((each) => {
    const digits = numberIn(each, "at-most-fraction-digits", "digits");
    const factor = numberIn(each, "multiple-of-factor", "factor");
    return (digits === undefined || bound.scaleOf() <= Number(digits.toString())) && (factor === undefined || bound.divide(factor, 0, "down").multiply(factor).equals(bound));
  });

const tightest = (chain: readonly Chained[], rule: "at-least-bound" | "at-most-bound"): { definition: string; bound: string }[] => {
  const side = rule === "at-least-bound" ? 1 : -1;
  const found = chain.flatMap((each) => {
    const bound = numberIn(each, rule, "bound");
    return bound === undefined ? [] : [{ definition: each.definition, bound }];
  });
  const [first] = found.toSorted((one, other) => side * other.bound.compare(one.bound));
  return first === undefined || !fits(chain, first.bound) ? [] : [{ definition: first.definition, bound: first.bound.toString() }];
};

const placesIn = (byUrn: ReadonlyMap<string, DomainModel>, operation: string, input: TypeModel): (Place & { type: TypeModel })[] => {
  const visit = (type: TypeModel, path: string[], within: readonly string[]): (Place & { type: TypeModel })[] => {
    if (!("ref" in type) || path.length > DEEPEST || within.includes(type.ref)) return [];
    const definition = definitionAt(byUrn, type.ref);
    if (definition === undefined) return [];
    const inner = [...within, type.ref];
    const next = (each: TypeModel | undefined, ...keys: string[]): (Place & { type: TypeModel })[] => (each === undefined ? [] : visit(filled(each, type.arguments), [...path, ...keys], inner));
    return [
      { operation, path, type },
      ...next(definition.narrows).filter((each) => each.path.length > path.length),
      ...Object.entries(definition.properties ?? {}).flatMap(([name, property]) => next(property.type, name)),
      ...next(definition.items, EACH),
      ...next(definition.values, EACH),
      ...Object.values(definition.variants ?? {}).flatMap((variant) => next(variant.type)),
    ];
  };
  return visit(input, [], []);
};

export const boundFacts = (byUrn: ReadonlyMap<string, DomainModel>, model: DomainModel): BoundFact[] => {
  const own = new Set(Object.values(model.definitions).map(({ urn }) => urn));
  const known = new Map([...byUrn, [model.contract.urn, model]]);
  const found = new Map<string, BoundFact & { places: BoundPlace[] }>();
  for (const { type, ...place } of Object.values(model.operations).flatMap(({ urn, input }) => placesIn(known, urn, input))) {
    const chain = chainOf(known, type);
    for (const side of ["at-least-bound", "at-most-bound"] as const) {
      for (const { definition, bound } of tightest(chain, side)) {
        if (!own.has(definition)) continue;
        const rule = `${CORE_RULE}${side}`;
        const fact = found.get(`${definition} ${rule}`) ?? { definition, rule, bound, places: [] };
        fact.places.push(place);
        found.set(`${definition} ${rule}`, fact);
      }
    }
  }
  return [...found.values()];
};
