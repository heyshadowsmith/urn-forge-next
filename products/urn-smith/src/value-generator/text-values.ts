import { cachedIn } from "../cached.ts";
import { readPattern } from "../contracts/i-regexp.ts";
import type { RuleUseModel, ValueModel } from "../model/model.ts";
import { CORE_RULE as RULE } from "../model/parts.ts";
import { fewOfFormat, LETTERS, manyOfFormat, missOfFormat, randomOfFormat } from "./formats.ts";
import { choicesOf, countOf, type Ctx, type Edge, edgeOf, fewest, inChoices, listOf, most, type Node, remembered, sameValue, textOf, textsIn, uses } from "./nodes.ts";
import { randomFree, randomMatch } from "./random-text.ts";
import { between, pick, type Random } from "./random.ts";
import { LONG, matchesOf } from "./regex.ts";
import { hasFormat } from "./second-formats.ts";
import { regexOf } from "./second-pattern.ts";

const codePoints = (value: string): number => [...value].length;

const lettersOf = (length: number): string[] => [...LETTERS].map((letter) => `${letter}${"a".repeat(length - 1)}`);

const MISSES = ["!", " ", "A", "a", "0", "-"];

export const stringsOf = (node: Node, name: string, argument: string): string[] => uses(node, name).flatMap((use) => textsIn(use.arguments[argument]));

const compiled = new Map<string, RegExp | undefined>();

const regexFor = (source: string): RegExp | undefined => cachedIn(compiled, source, () => regexOf(source));

interface StringTest {
  key: string;
  length: (value: string) => boolean;
  shape: (value: string) => boolean;
}

const tests = new WeakMap<RuleUseModel[], StringTest>();

export const testOf = (node: Node): StringTest =>
  cachedIn(tests, node.rules, () => {
    const [low, high] = [fewest(node, "at-least-characters"), most(node, "at-most-characters")];
    const choices = choicesOf(node);
    const regexes = stringsOf(node, "matches-pattern", "pattern").map(regexFor);
    const formats = stringsOf(node, "standard-format", "format");
    return {
      key: JSON.stringify(node.rules),
      length: (value) => (low === 0 || codePoints(value) >= low) && (high === Number.POSITIVE_INFINITY || codePoints(value) <= high),
      shape: (value) => (choices.length === 0 || inChoices(node, { string: value })) && regexes.every((regex) => regex?.test(value) ?? false) && formats.every((format) => hasFormat(format, value)),
    };
  });

export const stringHolds = (node: Node, value: string): boolean => testOf(node).length(value) && testOf(node).shape(value);

export const lengthOf = (node: Node): number => Math.min(Math.max(1, fewest(node, "at-least-characters")), most(node, "at-most-characters"));

const stringCandidates = (node: Node, length: number): string[] => {
  const choices = choicesOf(node);
  if (choices.length > 0) return [...new Set(choices.flat().flatMap(textsIn))];
  const [format] = stringsOf(node, "standard-format", "format");
  const sources = stringsOf(node, "matches-pattern", "pattern");
  const matched = [...new Set(sources.flatMap((source) => matchesOf(source, length)))];
  if (format !== undefined) {
    const few = [...fewOfFormat(format), ...matched].filter((value) => stringHolds(node, value));
    return few.length > 0 ? few : manyOfFormat(format).filter((value) => stringHolds(node, value));
  }
  if (sources.length > 0) return matched;
  return length === 0 ? [""] : lettersOf(length);
};

const good = new Map<string, string[]>();

export const goodStrings = (node: Node, length: number): string[] => {
  const size = stringsOf(node, "standard-format", "format").length > 0 ? lengthOf(node) : length;
  return cachedIn(good, `${String(size)} ${testOf(node).key}`, () => [...new Set(stringCandidates(node, size).filter((value) => stringHolds(node, value)))]);
};

export const stringValues = (node: Node, count: number): string[] | undefined => {
  const found = goodStrings(node, lengthOf(node));
  return found.length >= count ? found.slice(0, count) : undefined;
};

const runsOf = (node: Node, length: number): string[] => {
  const [source] = length > LONG ? stringsOf(node, "matches-pattern", "pattern") : [];
  return source === undefined ? [] : [...new Set(matchesOf(source, length).flatMap((value) => [...value]))].map((character) => character.repeat(length));
};

const ofLength = (node: Node, length: number, holds: (node: Node, value: string) => boolean): string | undefined =>
  [...stringCandidates(node, length), "a".repeat(length), ...runsOf(node, length)].find((value) => codePoints(value) === length && holds(node, value));

const nearMiss = (node: Node, sample: string, source: string): string | undefined => {
  const regex = regexFor(source);
  if (regex === undefined) return undefined;
  const points = [...sample];
  for (let index = points.length - 1; index >= 0; index -= 1) {
    for (const miss of MISSES) {
      const value = [...points.slice(0, index), miss, ...points.slice(index + 1)].join("");
      if (!regex.test(value) && testOf(node).length(value)) return value;
    }
  }
  return [`${sample}!`, ""].find((value) => !regex.test(value));
};

export const stringEdges = (node: Node): Edge[] => {
  const sample = stringValues(node, 1)?.[0];
  if (sample === undefined) return [];
  return node.rules.flatMap((use): Edge[] => {
    const count = countOf(use.arguments["count"]) ?? 0;
    const outside = (length: number): string => ofLength(node, length, (each, value) => testOf(each).shape(value)) ?? "a".repeat(length);
    const pair = (accepted: string | undefined, refused: string | undefined): Edge[] =>
      accepted !== undefined && stringHolds(node, accepted) ? edgeOf(use.rule, [], textOf(accepted), textOf(refused)) : [];
    switch (use.rule) {
      case `${RULE}at-least-characters`:
        return pair(ofLength(node, count, stringHolds), count > 0 ? outside(count - 1) : undefined);
      case `${RULE}at-most-characters`:
        return pair(ofLength(node, count, stringHolds), outside(count + 1));
      case `${RULE}one-of-choices`: {
        const choices = listOf(use.arguments["choices"]);
        return pair(sample, lettersOf(lengthOf(node)).find((value) => !choices.some((choice) => sameValue(choice, { string: value }))));
      }
      case `${RULE}matches-pattern`:
        return textsIn(use.arguments["pattern"]).flatMap((source) => pair(sample, nearMiss(node, sample, source)));
      case `${RULE}standard-format`:
        return textsIn(use.arguments["format"]).flatMap((format) => pair(sample, missOfFormat(format)));
      default:
        return [];
    }
  });
};

const LONGER = 40;

const freshString = (ctx: Ctx, node: Node, random: Random, length: number): string | undefined => {
  const [format] = stringsOf(node, "standard-format", "format");
  if (format !== undefined) return randomOfFormat(format, random);
  const source = stringsOf(node, "matches-pattern", "pattern").at(-1);
  const pattern = source === undefined ? undefined : remembered(ctx, `pattern ${source}`, () => readPattern(source));
  return pattern === undefined ? randomFree(length, random) : randomMatch(pattern, length, random);
};

export const randomString = (ctx: Ctx, node: Node, random: Random): ValueModel | undefined => {
  const low = fewest(node, "at-least-characters");
  const length = Math.min(between(random, low, low + (random() < 0.1 ? LONGER : 8)), most(node, "at-most-characters"));
  if (choicesOf(node).length === 0) {
    for (let tries = 0; tries < 8; tries += 1) {
      const value = freshString(ctx, node, random, length);
      if (value !== undefined && stringHolds(node, value)) return { string: value };
    }
  }
  return textOf(pick(random, goodStrings(node, length)) ?? stringValues(node, 1)?.[0]);
};
