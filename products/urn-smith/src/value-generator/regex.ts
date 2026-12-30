import { type Pattern, readPattern } from "../contracts/i-regexp.ts";
import { tick } from "./budget.ts";

export const LONG = 64;
const PREFERRED = [..."abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((character) => character.codePointAt(0) ?? 0);

export const picks = (holds: (point: number) => boolean): string[] => {
  const found: number[] = PREFERRED.filter(holds).slice(0, 3);
  for (let point = 0x21; found.length < 3 && point < 0x3000; point += 1) if (holds(point) && !found.includes(point)) found.push(point);
  return found.map((point) => String.fromCodePoint(point));
};

const PER_LENGTH = 4;

const shortest = (values: string[]): string[] => {
  const counts = new Map<number, number>();
  return [...new Set(values)]
    .map((value) => ({ value, length: [...value].length }))
    .sort((left, right) => left.length - right.length)
    .filter(({ length }) => {
      const count = counts.get(length) ?? 0;
      counts.set(length, count + 1);
      return count < PER_LENGTH;
    })
    .slice(0, LONG)
    .map(({ value }) => value);
};

const join = (lefts: string[], rights: string[]): string[] => {
  tick();
  const ends = rights.map((right) => ({ right, size: [...right].length }));
  const pairs: [string, string][][] = [];
  for (const left of lefts) {
    const size = [...left].length;
    for (const end of ends) (pairs[size + end.size] ??= []).push([left, end.right]);
  }
  const kept: string[] = [];
  for (const group of pairs) {
    const alike = new Set<string>();
    for (const [left, right] of group ?? []) {
      if (alike.size === PER_LENGTH) break;
      alike.add(`${left}${right}`);
    }
    kept.push(...alike);
    if (kept.length >= LONG) break;
  }
  return kept.slice(0, LONG);
};

const matches = (pattern: Pattern, extra: number): string[] => {
  if ("holds" in pattern) return picks(pattern.holds);
  if ("any" in pattern) return shortest(pattern.any.flatMap((branch) => matches(branch, extra)));
  if ("all" in pattern) return pattern.all.reduce<string[]>((found, part) => join(found, matches(part, extra)), [""]);
  const items = matches(pattern.repeat, extra);
  const found: string[] = [];
  let repeated = pattern.min === 0 ? [""] : items;
  for (let count = 1; count < pattern.min; count += 1) repeated = join(repeated, items);
  for (let count = pattern.min; count <= Math.min(pattern.max ?? Number.POSITIVE_INFINITY, pattern.min + extra); count += 1) {
    found.push(...repeated);
    repeated = join(repeated, items);
  }
  return shortest(found);
};

const found = new Map<string, string[]>();

export const matchesOf = (source: string, length: number): string[] => {
  const extra = Math.min(LONG, Math.max(3, length));
  const key = `${String(extra)} ${source}`;
  const known = found.get(key);
  if (known !== undefined) return known;
  const pattern = readPattern(source);
  const made = pattern === undefined ? [] : matches(pattern, extra);
  found.set(key, made);
  return made;
};
