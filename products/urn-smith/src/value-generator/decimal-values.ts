import type { RuleUseModel, ValueModel } from "../model/model.ts";
import { CORE_RULE as RULE } from "../model/parts.ts";
import { Dec, largest, least, unit, ZERO } from "./decimals.ts";
import { choicesOf, countOf, decimalOf, type Edge, edgeOf, KNOWN, listOf, type Node, sameValue, unique, uses } from "./nodes.ts";
import { pick, type Random } from "./random.ts";

export const FAR = [10n, 100n, 1000n, 1_000_000n];

const boundsOf = (node: Node, ...names: string[]): Dec[] => names.flatMap((name) => uses(node, name)).flatMap((use) => decimalOf(use.arguments["bound"]) ?? []);

const lowsOf = (node: Node): Dec[] => boundsOf(node, "at-least-bound", "more-than-bound");

const highsOf = (node: Node): Dec[] => boundsOf(node, "at-most-bound", "less-than-bound");

export const stepOf = (node: Node): Dec => {
  const factors = uses(node, "multiple-of-factor").flatMap((use) => decimalOf(use.arguments["factor"]) ?? []);
  const scales = uses(node, "at-most-fraction-digits").flatMap((use) => countOf(use.arguments["digits"]) ?? []);
  const scale = scales.length === 0 ? undefined : unit(Math.min(...scales));
  if (factors.length > 0) return [...factors, ...(scale === undefined ? [] : [scale])].reduce((left, right) => left.leastMultipleWith(right));
  if (scale !== undefined) return scale;
  const choices = choicesOf(node).flat().flatMap((choice) => decimalOf(choice) ?? []);
  return unit(Math.max(0, ...[...lowsOf(node), ...highsOf(node), ...choices].map((value) => value.plain().scale)));
};

const hasStep = (node: Node): boolean => node.rules.some(({ rule }) => rule === `${RULE}multiple-of-factor` || rule === `${RULE}at-most-fraction-digits`);

const ORDERS = new Map<string, (order: number) => boolean>([
  [`${RULE}at-least-bound`, (order) => order >= 0],
  [`${RULE}more-than-bound`, (order) => order > 0],
  [`${RULE}at-most-bound`, (order) => order <= 0],
  [`${RULE}less-than-bound`, (order) => order < 0],
]);

export const decimalHolds = (node: Node, value: Dec, except?: string): boolean =>
  node.rules.every((use) => {
    if (use.rule === except) return true;
    const keeps = ORDERS.get(use.rule);
    const bound = decimalOf(use.arguments["bound"]);
    if (keeps !== undefined) return bound !== undefined && keeps(value.compare(bound));
    switch (use.rule) {
      case `${RULE}at-most-fraction-digits`:
        return value.plain().scale <= (countOf(use.arguments["digits"]) ?? 0);
      case `${RULE}multiple-of-factor`: {
        const factor = decimalOf(use.arguments["factor"]);
        return factor !== undefined && value.isMultipleOf(factor);
      }
      case `${RULE}one-of-choices`:
        return listOf(use.arguments["choices"]).some((choice) => sameValue(choice, { decimal: value.toString() }));
      default:
        return !KNOWN.has(use.rule);
    }
  });

export const decimalSample = (node: Node): Dec | undefined => {
  const step = stepOf(node);
  const choices = choicesOf(node).flat().flatMap((choice) => decimalOf(choice) ?? []);
  const lows = lowsOf(node).map((bound) => bound.ceilTo(step));
  const highs = highsOf(node).map((bound) => bound.floorTo(step));
  const candidates = [...choices, ZERO, ...lows, ...lows.map((low) => low.plus(step)), ...highs, ...highs.map((high) => high.minus(step))];
  return candidates.find((candidate) => decimalHolds(node, candidate));
};

export const decimalValues = (node: Node, count: number): Dec[] | undefined => {
  const start = decimalSample(node);
  if (start === undefined) return undefined;
  const step = stepOf(node);
  const found = [start];
  for (const direction of [step, ZERO.minus(step)]) {
    let next = start.plus(direction);
    for (let tries = 0; found.length < count && tries < count * 4; tries += 1, next = next.plus(direction)) if (decimalHolds(node, next)) found.push(next);
  }
  return found.length >= count ? found.slice(0, count) : undefined;
};

export const numberOf = (value: Dec | undefined): ValueModel | undefined => (value === undefined ? undefined : { decimal: value.toString() });

const decimalEdge = (node: Node, use: RuleUseModel, accepted: Dec | undefined, refused: Dec | undefined): Edge[] =>
  accepted === undefined || !decimalHolds(node, accepted) ? [] : edgeOf(use.rule, [], numberOf(accepted), numberOf(refused));

export const decimalEdges = (node: Node): Edge[] => {
  const sample = decimalSample(node);
  if (sample === undefined) return [];
  const step = stepOf(node);
  return node.rules.flatMap((use) => {
    const bound = decimalOf(use.arguments["bound"]);
    const lowest = bound?.ceilTo(step);
    const highest = bound?.floorTo(step);
    switch (use.rule) {
      case `${RULE}at-least-bound`:
        return lowest === undefined || bound === undefined ? [] : decimalEdge(node, use, lowest, (highest ?? bound).compare(bound) < 0 ? highest : bound.minus(step));
      case `${RULE}more-than-bound`:
        return highest === undefined ? [] : decimalEdge(node, use, highest.plus(step), highest);
      case `${RULE}at-most-bound`:
        return highest === undefined ? [] : decimalEdge(node, use, highest, highest.plus(step));
      case `${RULE}less-than-bound`:
        return lowest === undefined ? [] : decimalEdge(node, use, lowest.minus(step), lowest);
      case `${RULE}at-most-fraction-digits`: {
        const digits = countOf(use.arguments["digits"]) ?? 0;
        const finer = sample.plus(unit(digits));
        return decimalEdge(node, use, decimalHolds(node, finer) ? finer : sample, sample.plus(unit(digits + 1)));
      }
      case `${RULE}multiple-of-factor`: {
        const factor = decimalOf(use.arguments["factor"]);
        if (factor === undefined) return [];
        const small = unit(factor.plain().scale);
        const off = small.isMultipleOf(factor) ? unit(factor.plain().scale + 1) : small;
        const up = sample.plus(off);
        return decimalEdge(node, use, sample, decimalHolds(node, up, use.rule) ? up : sample.minus(off));
      }
      case `${RULE}one-of-choices`: {
        const choices = listOf(use.arguments["choices"]).flatMap((choice) => decimalOf(choice) ?? []);
        const near = choices.flatMap((choice) => [choice.plus(step), choice.minus(step)]).filter((value) => !choices.some((choice) => choice.compare(value) === 0));
        return decimalEdge(node, use, sample, near.find((value) => decimalHolds(node, value, use.rule)) ?? near[0]);
      }
      default:
        return [];
    }
  });
};

const SPREAD = 1000n;
const AWKWARD = ["0.5", "0.125", "0.01", "-0.5", "0.1", "1.005", "33.335"].map((each) => Dec.parse(each));

export const randomDecimal = (node: Node, random: Random): ValueModel | undefined => {
  const choices = choicesOf(node).flat();
  if (choices.length > 0) return pick(random, choices);
  const sample = decimalSample(node);
  if (sample === undefined) return undefined;
  const special = random() < 0.2 ? pick(random, [...AWKWARD, ...FAR.map((units) => new Dec(units, 0))].filter((value) => decimalHolds(node, value))) : undefined;
  if (special !== undefined) return { decimal: special.toString() };
  const step = hasStep(node) ? stepOf(node) : unit(stepOf(node).scale + (pick(random, [0, 0, 1, 2, 3]) ?? 0));
  const [near, whole] = [new Dec(step.units * SPREAD, step.scale), new Dec(SPREAD, 0)];
  const spread = near.compare(whole) < 0 ? whole : near;
  const low = largest([sample.minus(spread), ...lowsOf(node).map((bound) => bound.ceilTo(step))])!;
  const high = least([sample.plus(spread), ...highsOf(node).map((bound) => bound.floorTo(step))])!;
  const scale = Math.max(low.scale, high.scale);
  const [from, to, unitStep] = [low.unitsAt(scale), high.unitsAt(scale), step.unitsAt(Math.max(step.scale, scale))];
  if (to < from || unitStep === 0n) return { decimal: sample.toString() };
  const count = Number((to - from) / unitStep);
  for (let tries = 0; tries < 8; tries += 1) {
    const value = new Dec(from + BigInt(Math.floor(random() * (count + 1))) * unitStep, scale);
    if (decimalHolds(node, value)) return { decimal: value.toString() };
  }
  return { decimal: sample.toString() };
};

export const FEW = 100;

export const fewDecimals = (node: Node): ValueModel[] | undefined => {
  if (choicesOf(node).length > 0) return unique(choicesOf(node)[0] ?? []).filter((value) => "decimal" in value && decimalHolds(node, Dec.parse(value.decimal)));
  const [low, high] = [largest(lowsOf(node)), least(highsOf(node))];
  if (!hasStep(node) || low === undefined || high === undefined) return undefined;
  const step = stepOf(node);
  const found: Dec[] = [];
  for (let next = low.ceilTo(step); next.compare(high) <= 0; next = next.plus(step)) if (found.push(next) > FEW) return undefined;
  return found.filter((value) => decimalHolds(node, value)).map((value) => ({ decimal: value.toString() }));
};
