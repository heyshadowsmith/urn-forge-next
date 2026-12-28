import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesPattern } from "../contracts/i-regexp.ts";
import { isAllowedPattern, partWithNoForm, passingPattern } from "./patterns.ts";

const REWRITTEN: [string, string, string[], string[]][] = [
  ["^[A-Z]{2}[0-9]{4}$", "[A-Z]{2}[0-9]{4}", ["AB1234"], ["^AB1234$", "AB123"]],
  ["^GC-\\d{8}$", "GC-[0-9]{8}", ["GC-12345678"], ["GC-1234567"]],
  ["^(?:a|b)\\w$", "(a|b)[A-Za-z0-9_]", ["a_", "bZ"], ["c1", "a-"]],
  ["^(?:a$|^b$)$", "(a|b)", ["a", "b"], ["ab"]],
  ["^[\\d\\s-]+\\d$", "[0-9 \\t\\n\\r-]+[0-9]", ["1 2-3"], ["1a2"]],
  ["^\\$\\d\\/\\$$", "[$][0-9]/[$]", ["$1/$"], ["1/", "\\$1/$"]],
  ["^[\\$\\d]$", "[$0-9]", ["$", "5"], ["\\"]],
  ["^\\^a$", "\\^a", ["^a"], ["a"]],
  ["^a\\\\$", "a\\\\", ["a\\"], ["a"]],
  ["^[(?:^$]\\d$", "[(?:^$][0-9]", ["?1", "$1", "^1"], ["a1"]],
];

test("a JavaScript pattern gets a form that a contract can have and that matches the same texts", () => {
  for (const [given, wanted, matches, others] of REWRITTEN) {
    assert.equal(isAllowedPattern(given), false, given);
    assert.equal(passingPattern(given), wanted, given);
    assert.equal(isAllowedPattern(wanted), true, wanted);
    for (const text of [...matches, ...others]) {
      assert.equal(new RegExp(given, "u").test(text), matches.includes(text), `${given} ${text}`);
      assert.equal(matchesPattern(wanted, text), matches.includes(text), `${wanted} ${text}`);
    }
  }
});

test("a pattern with no such form gets the part that a contract cannot have", () => {
  const parts: [string, string | undefined][] = [
    ["^(?=a)a$", "(?="],
    ["(?<!a)b", "(?<!"],
    ["(?<year>\\d)", "(?<year>"],
    ["a+?", "+?"],
    ["\\bfoo", "\\b"],
    ["[\\D]", "\\D"],
    ["\\+?(", undefined],
    ["[+?](", undefined],
    ["a{2001}", undefined],
  ];
  for (const [given, part] of parts) {
    assert.equal(passingPattern(given), undefined, given);
    assert.equal(partWithNoForm(given), part, given);
  }
});
