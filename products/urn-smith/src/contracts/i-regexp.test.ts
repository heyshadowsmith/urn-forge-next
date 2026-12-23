import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesPattern, readPattern } from "./i-regexp.ts";

const REFUSED = ["(", ")", "a)(b", "[", "[]", "[^]", "]", "{", "}", "*", "a**", "a*?", "a{", "a{}", "a{,2}", "a{2,1}", "a{x}", "(?=a)a", "(?<n>a)", "(?:a)", "\\", "\\s", "\\d", "\\b", "\\1", "\\$", "\\/", "\\p", "\\pL", "\\p{", "\\p{Latin}", "\\p{Lx}", "[a-c-e]", "[a-", "[--a]", "[c-a]", "[a[b]", "[\\s]", "[a-\\p{L}]"];

test("a pattern outside RFC 9485 is refused", () => {
  for (const source of REFUSED) assert.equal(readPattern(source), undefined, source);
});

const MATCHES: [string, string[], string[]][] = [
  ["", [""], ["a"]],
  ["()", [""], ["a"]],
  ["^a$", ["^a$"], ["a"]],
  ["a|bc|", ["a", "bc", ""], ["b", "ac"]],
  ["a{2}", ["aa"], ["a", "aaa"]],
  ["a{0}", [""], ["a"]],
  ["a{2,}", ["aa", "aaaa"], ["a"]],
  ["a{1,3}b", ["ab", "aaab"], ["b", "aaaab"]],
  ["(ab)+c?", ["ab", "ababc"], ["", "abcc", "aba"]],
  ["(a*)*", ["", "aaa"], ["b"]],
  [".", ["a", ".", "\u2028", "😀"], ["", "\n", "\r", "ab"]],
  ["[^\\n]", ["\r"], ["\n"]],
  ["[-a]", ["-", "a"], ["b"]],
  ["[a-]", ["-", "a"], ["b"]],
  ["[^-a]", ["b", "^"], ["-", "a"]],
  ["[a-c.^]", ["b", ".", "^"], ["-", "d"]],
  ["[\\]\\[\\\\\\-]", ["]", "[", "\\", "-"], ["a"]],
  ["[\\--/]", ["-", ".", "/"], [",", "0"]],
  ["[😀-😂]", ["😁"], ["😃"]],
  ["\\(\\)\\*\\+\\-\\.\\?\\[\\\\\\]\\^\\{\\|\\}\\n\\r\\t", ["()*+-.?[\\]^{|}\n\r\t"], ["()"]],
  ["\\p{Lu}\\P{L}", ["À1"], ["à1", "ÀB"]],
  ["[^\\p{L}\\P{N}]", ["1"], ["a", "-"]],
];

test("a pattern matches the whole text as RFC 9485 says", () => {
  for (const [source, yes, no] of MATCHES) {
    for (const text of yes) assert.equal(matchesPattern(source, text), true, `${source} ${text}`);
    for (const text of no) assert.equal(matchesPattern(source, text), false, `${source} ${text}`);
  }
});

test("a pattern has at most 2000 steps, with each repeat written out, and at most 500 groups in each other", () => {
  assert.equal(matchesPattern("a{0,1000}", "a".repeat(1000)), true);
  for (const source of ["a{2000}", "a{1997,}", "(a{100}){20}", "a{1994}(b|)"]) assert.notEqual(readPattern(source), undefined, source);
  for (const source of ["a{2001}", "a{0,1001}", "a{1998,}", "(a{100}){21}", "a{1995}(b|)", "(){99999999999}", "a{99999999999999999999}", `(a{${"9".repeat(400)}}){0}`]) assert.equal(readPattern(source), undefined, source);
  const groups = (count: number): string => `${"(".repeat(count)}a${")".repeat(count)}`;
  assert.equal(matchesPattern(groups(500), "a"), true);
  assert.equal(readPattern(groups(501)), undefined);
  assert.equal(readPattern("(".repeat(100_000)), undefined);
  assert.equal(matchesPattern("(a)".repeat(501), "a".repeat(501)), true);
});

test("a repeat in a repeat takes time in line with the length of the text", () => {
  const started = performance.now();
  assert.equal(matchesPattern("(a+)+", `${"a".repeat(200_000)}!`), false);
  assert.equal(matchesPattern("((a*)*)*b", "a".repeat(200_000)), false);
  assert.equal(matchesPattern("[ab]*a[ab]{300}", "abbab".repeat(2000)), false);
  assert.ok(performance.now() - started < 5000);
});

test("a match gives the same answer after the matcher forgets what it knows", () => {
  const text = Array.from({ length: 60_000 }, (_, index) => String.fromCodePoint(0x4e00 + (index % 20_000), 0x10000 + index)).join("");
  assert.equal(matchesPattern("([^a][^b])*", text), true);
  assert.equal(matchesPattern("([^a][^b])*", `${text}c`), false);
  for (let count = 0; count < 1001; count += 1) assert.equal(matchesPattern(`a{${String(count)}}`, "a".repeat(count)), true);
  assert.equal(matchesPattern("a{7}", "a".repeat(7)), true);
});
