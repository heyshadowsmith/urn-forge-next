import assert from "node:assert/strict";
import { test } from "node:test";
import { Decimal } from "../contracts/runtime.ts";
import { readYaml } from "./read.ts";

const read = (text: string) => {
  const { value, problems } = readYaml(text);
  return { value, problems };
};
const PLAIN = "urn:urn-smith:contract-checking:rule:plain-decimal";
const BLOCK = "urn:urn-smith:contract-checking:rule:block-style";

test("each number keeps every digit of its source text", () => {
  const { value, problems } = readYaml("a: 0.10000000000000000001\nb:\n  - 12345678901234567890.5\n  - -3\n  - 0\n");
  assert.deepEqual(problems, []);
  assert.deepEqual(JSON.parse(JSON.stringify(value)), { a: "0.10000000000000000001", b: ["12345678901234567890.5", "-3", "0"] });
  assert.ok(value instanceof Object && (value as Record<string, unknown>)["a"] instanceof Decimal);
});

test("a number in another form is refused at its path", () => {
  assert.deepEqual(
    readYaml("a:\n  b:\n    - 1\n    - 1e5\n").problems.map((problem) => `${problem.path} ${problem.rule}`),
    [`/a/b/1 ${PLAIN}`],
  );
});

test("a quoted number is a string", () => {
  assert.deepEqual(read("a: '007'\n"), { value: { a: "007" }, problems: [] });
});

test("a number of more than 100000 digits is refused", () => {
  assert.deepEqual(readYaml(`a: ${"9".repeat(100000)}\n`).problems, []);
  assert.deepEqual(
    readYaml(`a: 0.${"1".repeat(100000)}\n`).problems.map((problem) => problem.rule),
    [PLAIN],
  );
});

test("a map or a list in flow style is refused at its path", () => {
  assert.deepEqual(
    readYaml("a: {}\nb: []\nc:\n  - {d: 1}\n  - [2]\n").problems.map((problem) => `${problem.path} ${problem.rule}`),
    [`/a ${BLOCK}`, `/b ${BLOCK}`, `/c/0 ${BLOCK}`, `/c/1 ${BLOCK}`],
  );
});

test("a map or a list as a key is refused at its path, and a number as a key is its text", () => {
  assert.deepEqual(read("a:\n  ? - 1\n  : b\n"), { value: undefined, problems: [{ path: "/a/[1]", rule: "urn:urn-smith:core:rule:value-fits-type", message: "Must be a string", fix: "Use a string" }] });
  assert.deepEqual(read("1: a\n2: b\n"), { value: { "1": "a", "2": "b" }, problems: [] });
});

test("a map or a list in block style is read", () => {
  assert.deepEqual(readYaml("a:\n  b: 1\nc:\n  - d\n  - e: none\n").problems, []);
});
