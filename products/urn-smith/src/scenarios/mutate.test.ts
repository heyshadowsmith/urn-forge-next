import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { mutantsOf, operationLines } from "./mutate.ts";

const GRADING = fileURLToPath(new URL("../../fixtures/scenarios/grading.implementation.ts", import.meta.url));

const changes = (source: string): string[] => mutantsOf(source).map(({ change }) => change);
const sources = (source: string): string[] => mutantsOf(source).map((mutant) => mutant.source);

test("each comparison moves its boundary and is negated", () => {
  assert.deepEqual(sources("export const f = (a: number, b: number): boolean => a >= b;\n"), [
    "export const f = (a: number, b: number): boolean => a > b;\n",
    "export const f = (a: number, b: number): boolean => a < b;\n",
  ]);
  assert.deepEqual(changes("const f = (a: number, b: number) => [a < b, a <= b, a > b, a === b, a !== b];\n"), [
    "`<` to `<=`",
    "`<` to `>=`",
    "`<=` to `<`",
    "`<=` to `>`",
    "`>` to `>=`",
    "`>` to `<=`",
    "`===` to `!==`",
    "`!==` to `===`",
  ]);
});

test("each arithmetic operator becomes its opposite", () => {
  assert.deepEqual(changes("const f = (a: number, b: number) => [a + b, a - b, a * b, a / b, a % b];\n"), [
    "`+` to `-`",
    "`-` to `+`",
    "`*` to `/`",
    "`/` to `*`",
    "`%` to `*`",
  ]);
});

test("each arithmetic call of a decimal gives its receiver", () => {
  assert.deepEqual(sources("const f = (n: Decimal, m: Decimal) => n.add(m).negate();\n"), [
    "const f = (n: Decimal, m: Decimal) => n.negate();\n",
    "const f = (n: Decimal, m: Decimal) => n.add(m);\n",
  ]);
  assert.deepEqual(changes("const f = (n: Decimal, m: Decimal) => [n.multiply(m), n.compare(m)];\n"), ["`n.multiply(m)` to `n`"]);
});

test("each boolean literal is flipped", () => {
  assert.deepEqual(sources("const yes = true;\nconst no = false;\n"), ["const yes = false;\nconst no = false;\n", "const yes = true;\nconst no = true;\n"]);
});

test("each constant moves up one and down one, in a number or in text that reads as a decimal", () => {
  assert.deepEqual(changes('const f = () => [2, of("10"), of("-1.5"), of("ten")];\n'), [
    "`2` to `3`",
    "`2` to `1`",
    '`"10"` to `"11"`',
    '`"10"` to `"9"`',
    '`"-1.5"` to `"-0.5"`',
    '`"-1.5"` to `"-2.5"`',
  ]);
});

test("each branch is dropped once for each side", () => {
  assert.deepEqual(sources("const f = (c: boolean) => (c ? 1 : 0);\n").slice(-2), ["const f = (c: boolean) => (1);\n", "const f = (c: boolean) => (0);\n"]);
  assert.deepEqual(changes("const f = (c: boolean): number => {\n  if (c) {\n    return 1;\n  }\n  return 0;\n};\n").filter((change) => change.startsWith("`c`")), ["`c` to `true`", "`c` to `false`"]);
});

test("a type, an import and a key are never changed", () => {
  assert.deepEqual(mutantsOf('import type { Count } from "./grading.generated.ts";\ntype One = 1;\nconst map = { 2: "x" };\n'), []);
});

test("each mutant names the line of its change", () => {
  assert.deepEqual(
    mutantsOf("const a = 1;\n\nconst b = true;\n").map(({ line }) => line),
    [1, 1, 3],
  );
});

test("the mutants of the fixture implementation cover each change that it holds", () => {
  const source = readFileSync(GRADING, "utf8");
  const mutants = mutantsOf(source);
  const lineOf = (text: string): number => source.split("\n").findIndex((line) => line.includes(text)) + 1;
  const at = (text: string): string[] => mutants.filter(({ line }) => line === lineOf(text)).map(({ change }) => change);
  assert.deepEqual(at("next:"), [
    '`"100"` to `"101"`',
    '`"100"` to `"99"`',
    "`0` to `1`",
    "`0` to `-1`",
    "`>=` to `>`",
    "`>=` to `<`",
    '`"100"` to `"101"`',
    '`"100"` to `"99"`',
    '`"1"` to `"2"`',
    '`"1"` to `"0"`',
    '`n.add(of("1"))` to `n`',
    '`n.compare(of("100")) >= 0 ? of("100") : n.add(of("1"))` to `of("100")`',
    '`n.compare(of("100")) >= 0 ? of("100") : n.add(of("1"))` to `n.add(of("1"))`',
  ]);
  assert.ok(at("double:").includes('`n.multiply(of("2"))` to `n`'));
  assert.ok(mutants.every((mutant) => mutant.source !== source));
});

test("the lines of each operation come from the object that the implementation file exports as implementation", () => {
  const source = ["export const implementation = {", "  double: (n: number) => n + n,", "  half: (n: number) => n / 2,", "};", ""].join("\n");
  assert.deepEqual([...operationLines(source)], [["double", [2, 2]], ["half", [3, 3]]]);
});
