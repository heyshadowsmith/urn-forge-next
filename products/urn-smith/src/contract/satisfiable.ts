import { Decimal, valueOf } from "../contracts/runtime.ts";
import { type Chain, chainOf, closed, keeps, list, type Use } from "./chain.ts";
import { closest } from "./closest.ts";
import { CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { entries, type FindPart, keys } from "./types.ts";

const REQUIRED = "urn:urn-smith:core:rule:required-properties";
const ZERO = Decimal.of("0");
const TENTH = Decimal.of("0.1");

const SHORTEST = new Map([
  ["date", "10"],
  ["date-time", "20"],
  ["time", "9"],
  ["uuid", "36"],
  ["email", "3"],
  ["uri", "2"],
]);
const LONGEST = new Map([
  ["date", "10"],
  ["uuid", "36"],
]);

interface Limit {
  at: Decimal;
  strict: boolean;
  told: string;
}

const decimalsOf = (uses: Use[], rule: string, parameter: string): Decimal[] =>
  uses.flatMap((use) => {
    const value = use.rule === rule ? valueOf(use.given, parameter) : undefined;
    return value instanceof Decimal ? [value] : [];
  });

const limits = (uses: Use[], rule: string, parameter: string, strict = false): Limit[] => decimalsOf(uses, rule, parameter).map((at) => ({ at, strict, told: `${rule} ${at.toString()}` }));

const formatLimits = (uses: Use[], lengths: Map<string, string>): Limit[] =>
  uses.flatMap(({ rule, given }) => {
    const format = String(valueOf(given, "format"));
    const length = lengths.get(format);
    return length === undefined ? [] : [{ at: Decimal.of(length), strict: false, told: `${rule} ${format}` }];
  });

const crosses = (low: Limit, high: Limit): boolean => {
  const difference = low.at.compare(high.at);
  return low.strict || high.strict ? difference >= 0 : difference > 0;
};

const crossed = (lows: Limit[], highs: Limit[]): string[] => lows.flatMap((low) => highs.flatMap((high) => (crosses(low, high) ? [`${low.told} and ${high.told} refuse each one`] : [])));

const stepsOf = (uses: Use[]): { step: Decimal; told: string }[] => [
  ...decimalsOf(uses, "at-most-fraction-digits", "digits").flatMap((digits) => {
    const count = Number(digits.toString());
    return Number.isInteger(count) && count >= 0 ? [{ step: TENTH.pow(count), told: `at-most-fraction-digits ${digits.toString()}` }] : [];
  }),
  ...decimalsOf(uses, "multiple-of-factor", "factor").flatMap((factor) => (factor.compare(ZERO) <= 0 ? [] : [{ step: factor, told: `multiple-of-factor ${factor.toString()}` }])),
];

const missed = (lows: Limit[], highs: Limit[], uses: Use[]): string[] =>
  stepsOf(uses).flatMap(({ step, told }) =>
    lows.flatMap((low) => {
      const next = low.at.divide(step, 0, "ceiling").multiply(step);
      const at = low.strict && next.equals(low.at) ? next.add(step) : next;
      return highs.flatMap((high) => (crosses({ at, strict: false, told }, high) ? [`${low.told}, ${high.told} and ${told} refuse each one`] : []));
    }),
  );

const choicesOf = (uses: Use[]): unknown[] | undefined => {
  const choices = uses.find(({ rule }) => rule === "one-of-choices");
  const listed = valueOf(choices?.given, "choices");
  return Array.isArray(listed) ? listed.filter((choice) => uses.every((use) => keeps(choice, use))) : undefined;
};

const sizeOf = (find: FindPart, chain: Chain, field: string): number | undefined => {
  const { uses, kind } = chainOf(find, closed(valueOf(chain.part, field), chain.scope));
  const choices = choicesOf(uses) ?? (kind === "boolean" ? [true, false] : undefined);
  return choices === undefined ? undefined : new Set(choices.map((choice) => String(choice))).size;
};

const tooMany = (size: number | undefined, least: Limit[]): Limit[] => (size === undefined ? [] : least.filter(({ at }) => at.compare(Decimal.of(String(size))) > 0));

const conflictOf = (find: FindPart, chain: Chain): string | undefined => {
  const { uses } = chain;
  const count = (rule: string): Limit[] => limits(uses, rule, "count");
  const [items, names] = [uses.some(({ rule }) => rule === "distinct-items") ? sizeOf(find, chain, "items") : undefined, sizeOf(find, chain, "keys")];
  const lows = [...limits(uses, "at-least-bound", "bound"), ...limits(uses, "more-than-bound", "bound", true)];
  const highs = [...limits(uses, "at-most-bound", "bound"), ...limits(uses, "less-than-bound", "bound", true)];
  const [conflict] = [
    ...(choicesOf(uses)?.length === 0 ? ["each choice of one-of-choices breaks another rule"] : []),
    ...tooMany(items, count("at-least-items")).map(({ told }) => `distinct-items and ${told} refuse each one, because an item has only ${String(items)} values`),
    ...tooMany(names, count("at-least-entries")).map(({ told }) => `${told} refuses each one, because a key has only ${String(names)} values`),
    ...crossed([...count("at-least-characters"), ...formatLimits(uses, SHORTEST)], [...count("at-most-characters"), ...formatLimits(uses, LONGEST)]),
    ...crossed(count("at-least-items"), count("at-most-items")),
    ...crossed(count("at-least-entries"), count("at-most-entries")),
    ...crossed(lows, highs),
    ...missed(lows, highs, uses),
  ];
  return conflict;
};

const nearest = (given: string, properties: string[]): { fix?: string } => {
  const name = closest(given, properties);
  return name === undefined ? {} : { fix: `Write ${name} in place of ${given}` };
};

export const checkSatisfiable = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] =>
  entries(valueOf(file, "definitions")).flatMap(([name, part]) => {
    const at = `/definitions/${name}/rules`;
    const chain = chainOf(find, `${own}:definition:${name}`);
    const properties = keys(valueOf(chain.part, "properties"));
    const unknown = list(valueOf(part, "rules")).flatMap((use, index) =>
      list(valueOf(valueOf(use, REQUIRED), "properties")).flatMap((property, position) =>
        properties.length === 0 || properties.includes(String(property))
          ? []
          : [{ path: `${at}/${String(index)}/${REQUIRED}/properties/${String(position)}`, rule: `${CONTRACT_CHECKING_URN}:rule:known-property`, message: "Must be a property of the object", allowed: properties.join(", "), ...nearest(String(property), properties) }],
      ),
    );
    const reason = conflictOf(find, chain);
    const inherited = conflictOf(find, chainOf(find, valueOf(part, "type")));
    return [...unknown, ...(reason === inherited ? [] : [{ path: at, rule: `${CONTRACT_CHECKING_URN}:rule:satisfiable-definition`, message: `Must have a value, but ${String(reason)}` }])];
  });
