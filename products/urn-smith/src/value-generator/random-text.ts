import type { Pattern } from "../contracts/i-regexp.ts";
import { tick } from "./budget.ts";
import { between, pick, type Random } from "./random.ts";
import { picks } from "./regex.ts";

const ENDS = [..."azAZ09"];
const FAR = ["é", "ß", "中", "\u0301", "😀", "𐐷"];
const PRINTED = Array.from({ length: 0x7f - 0x20 }, (_, index) => String.fromCodePoint(0x20 + index));
const FREE = [..."abcxyzABCXYZ019 -_.!?@", ...FAR];
const USUAL = 4;

interface Characters {
  ends: string[];
  near: string[];
  far: string[];
}

const known = new WeakMap<Pattern, Characters>();

const charactersOf = (pattern: Pattern & { holds: (point: number) => boolean }): Characters => {
  const found = known.get(pattern);
  if (found !== undefined) return found;
  const held = (characters: string[]): string[] => characters.filter((character) => pattern.holds(character.codePointAt(0) ?? 0));
  const near = held(PRINTED);
  const far = held(FAR);
  const made = { ends: held(ENDS), near: near.length + far.length === 0 ? picks(pattern.holds) : near, far };
  known.set(pattern, made);
  return made;
};

const characterOf = ({ ends, near, far }: Characters, random: Random): string => {
  const part = random();
  return (part < 0.2 ? pick(random, ends) : part < 0.3 ? pick(random, far) : undefined) ?? pick(random, near) ?? pick(random, far) ?? "";
};

export const randomMatch = (pattern: Pattern, length: number, random: Random): string => {
  tick();
  if ("holds" in pattern) return characterOf(charactersOf(pattern), random);
  if ("any" in pattern) return randomMatch(pick(random, pattern.any) ?? { all: [] }, length, random);
  if ("all" in pattern) return pattern.all.map((part) => randomMatch(part, length, random)).join("");
  const most = Math.min(pattern.max ?? Number.POSITIVE_INFINITY, pattern.min + Math.max(USUAL, length));
  const count = between(random, pattern.min, most);
  return Array.from({ length: count }, () => randomMatch(pattern.repeat, length, random)).join("");
};

export const randomFree = (length: number, random: Random): string => Array.from({ length }, () => pick(random, FREE)).join("");

export const changedText = (text: string, random: Random): string => {
  const points = [...text];
  const at = between(random, 0, points.length);
  const end = between(random, at, points.length);
  const part = points.slice(at, end);
  const character = pick(random, [...points, ...FREE]) ?? "a";
  const middles = [[], [character], [...part, ...part], [character, ...part], part.toReversed()];
  return [...points.slice(0, at), ...(pick(random, middles) ?? []), ...points.slice(end)].join("");
};
