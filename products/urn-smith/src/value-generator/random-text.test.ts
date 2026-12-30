import assert from "node:assert/strict";
import { test } from "node:test";
import { readPattern } from "../contracts/i-regexp.ts";
import { fewOfFormat, manyOfFormat, missOfFormat, randomOfFormat } from "./formats.ts";
import { seeded } from "./random.ts";
import { randomFree, randomMatch } from "./random-text.ts";
import { hasFormat } from "./second-formats.ts";
import { matchesOf } from "./regex.ts";
import { regexOf } from "./second-pattern.ts";

const COUNT = 2000;
const made = (seed: string, make: (random: () => number) => string): string[] => {
  const random = seeded(seed);
  return Array.from({ length: COUNT }, () => make(random));
};

for (const format of ["date", "date-time", "time", "uuid", "email", "uri"]) {
  test(`each value that the generator makes for ${format} has the format, and its miss does not`, () => {
    const random = made(format, (next) => randomOfFormat(format, next) ?? "");
    for (const value of [...fewOfFormat(format), ...manyOfFormat(format), ...random]) assert.ok(hasFormat(format, value), value);
    assert.equal(hasFormat(format, missOfFormat(format) ?? ""), false);
    assert.ok(new Set(random).size > 25);
  });
}

test("random dates reach the end of each month and 29 February", () => {
  const dates = made("dates", (next) => randomOfFormat("date", next) ?? "").map((date) => date.slice(5));
  for (const end of ["01-31", "02-28", "02-29", "04-30", "12-31"]) assert.ok(dates.includes(end), end);
});

test("each random match of a pattern matches it, and reaches the ends of a class", () => {
  for (const source of ["[a-z]+", "[A-Z]{2}-[0-9]{3,5}", "(red|green)?x*", "[^a]b", ".{3}", "[α-ω]+"]) {
    const pattern = readPattern(source);
    assert.ok(pattern !== undefined);
    const regex = regexOf(source);
    for (const value of made(source, (next) => randomMatch(pattern, 5, next))) assert.ok(regex?.test(value), `${source} ${value}`);
  }
  const letters = readPattern("[a-z]");
  assert.ok(letters !== undefined);
  assert.equal(new Set(made("letters", (next) => randomMatch(letters, 1, next))).size, 26);
});

test("random free text has the given number of characters, and some are outside the basic plane", () => {
  const texts = made("free", (next) => randomFree(4, next));
  assert.ok(texts.every((text) => [...text].length === 4));
  assert.ok(texts.some((text) => text.length > 4));
});

test("one seed gives the same values each time", () => {
  assert.deepEqual(made("same", (next) => randomFree(6, next)), made("same", (next) => randomFree(6, next)));
});

test("the search for the matches of a pattern gives each text once, the shortest first, and at most four of each length", () => {
  assert.deepEqual(matchesOf("(aa|a)*", 0), ["", "a", "aa", "aaa", "aaaa", "aaaaa", "aaaaaa"]);
  assert.deepEqual(matchesOf("(ab|c)[d-z]*", 0), ["c", "cd", "ce", "cf", "ab", "cdd", "cde", "cdf", "ced", "cddd", "cdde", "cddf", "cded", "abddd", "abdde", "abddf", "abded"]);
});
