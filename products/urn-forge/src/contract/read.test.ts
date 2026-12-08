import assert from "node:assert/strict";
import { test } from "node:test";
import { Decimal } from "./decimal.ts";
import { readYaml } from "./read.ts";

const PLAIN = "urn:urn-forge:contract-language:rule:plain-decimal";
const BLOCK = "urn:urn-forge:contract-language:rule:block-style";

test("each number keeps every digit of its source text", () => {
  const { value, problems } = readYaml("a: 0.10000000000000000001\nb:\n  - 12345678901234567890.5\n  - -3\n  - 0\n");
  assert.deepEqual(problems, []);
  assert.deepEqual(JSON.parse(JSON.stringify(value)), { a: "0.10000000000000000001", b: ["12345678901234567890.5", "-3", "0"] });
  assert.ok(value instanceof Object && (value as Record<string, unknown>)["a"] instanceof Decimal);
});

test("a number in any other form is refused at its path", () => {
  for (const source of ["1e5", ".5", "0x1F", "0o17", "+5", ".inf", "-.inf", ".nan", "-0", "007", "1.50", "1.0", "-0.0"]) {
    assert.deepEqual(
      readYaml(`a:\n  b:\n    - 1\n    - ${source}\n`).problems.map((problem) => `${problem.path} ${problem.rule}`),
      [`/a/b/1 ${PLAIN}`],
      source,
    );
  }
});

test("a quoted number is a string", () => {
  assert.deepEqual(readYaml("a: '007'\n"), { value: { a: "007" }, problems: [] });
});

test("a number of more than 100000 digits is refused", () => {
  assert.deepEqual(readYaml(`a: ${"9".repeat(100000)}\n`).problems, []);
  assert.deepEqual(
    readYaml(`a: 0.${"1".repeat(100000)}\n`).problems.map((problem) => problem.rule),
    [PLAIN],
  );
});

test("two decimals compare by value", () => {
  assert.equal(new Decimal(150n, 2).compare(new Decimal(15n, 1)), 0);
  assert.equal(new Decimal(-1n, 0).compare(new Decimal(1n, 30)), -1);
  assert.equal(new Decimal(1n, 1).compare(new Decimal(99999999999999999999n, 21)), 1);
});

test("a map or a list in flow style is refused at its path", () => {
  assert.deepEqual(
    readYaml("a: {}\nb: []\nc:\n  - {d: 1}\n  - [2]\n").problems.map((problem) => `${problem.path} ${problem.rule}`),
    [`/a ${BLOCK}`, `/b ${BLOCK}`, `/c/0 ${BLOCK}`, `/c/1 ${BLOCK}`],
  );
  assert.equal(readYaml("a: {}\n").value, undefined);
});

test("a map or a list in block style is read", () => {
  assert.deepEqual(readYaml("a:\n  b: 1\nc:\n  - d\n  - e: none\n").problems, []);
});
