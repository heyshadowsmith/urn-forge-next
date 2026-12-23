import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { changeOf, mutantsOf } from "./mutate.ts";

const GRADING = fileURLToPath(new URL("../../fixtures/scenarios/grading.implementation.ts", import.meta.url));

const changes = (source: string): string[] => mutantsOf(source).map(changeOf);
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
  assert.deepEqual(changes("const f = (n: Decimal, m: Decimal) => [n.multiply(m), n.equals(m)];\n"), ["`n.multiply(m)` to `n`"]);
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

test("each logical operator is swapped, and each of its sides is dropped", () => {
  assert.deepEqual(sources("const f = (a: boolean, b: boolean) => a && b;\n"), [
    "const f = (a: boolean, b: boolean) => a || b;\n",
    "const f = (a: boolean, b: boolean) => a;\n",
    "const f = (a: boolean, b: boolean) => b;\n",
  ]);
  assert.deepEqual(changes("const f = (a: boolean, b: boolean) => a || b;\n"), ["`||` to `&&`", "`a || b` to `a`", "`a || b` to `b`"]);
});

test("a swapped logical operator next to ?? keeps the parentheses of the source", () => {
  assert.ok(sources("const f = (a?: boolean, b?: boolean) => (a ?? false) && b;\n").includes("const f = (a?: boolean, b?: boolean) => (a ?? false) || b;\n"));
});

test("each negation and each fallback is dropped", () => {
  assert.deepEqual(changes("const f = (a: boolean) => !a;\n"), ["`!a` to `a`"]);
  assert.deepEqual(changes("const f = (a?: string) => a ?? \"b\";\n"), ['`a ?? "b"` to `a`']);
});

test("each rounding mode becomes the mode that is hardest to tell from it, and any other text stays", () => {
  assert.deepEqual(changes('const f = () => ["down", "up", "floor", "ceiling", "half-up", "half-even", "VIP"];\n'), [
    '`"down"` to `"half-up"`',
    '`"up"` to `"half-up"`',
    '`"floor"` to `"half-up"`',
    '`"ceiling"` to `"half-up"`',
    '`"half-up"` to `"half-even"`',
    '`"half-even"` to `"half-up"`',
  ]);
});

test("some and every turn into each other, and compare flips its sign", () => {
  assert.deepEqual(changes("const f = (a: boolean[]) => [a.some(Boolean), a.every(Boolean)];\n"), ["`some` to `every`", "`every` to `some`"]);
  assert.deepEqual(changes("const f = (n: Decimal, m: Decimal) => n.compare(m);\n"), ["`n.compare(m)` to `-n.compare(m)`"]);
  assert.deepEqual(changes("const f = (n: Decimal, m: Decimal) => n.compare(m) !== 0;\n").filter((change) => change.includes("to `-")), ["`0` to `-1`"]);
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
  const at = (text: string): string[] => mutants.filter(({ line }) => line === lineOf(text)).map(changeOf);
  assert.deepEqual(at("next:"), [
    '`"100"` to `"101"`',
    '`"100"` to `"99"`',
    '`n.compare(of("100"))` to `-n.compare(of("100"))`',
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

test("each mutant names the operation, or the function or constant outside the implementation, that holds it", () => {
  const source = ["const LIMIT = 1;", "function half(n: number) {", "  return n / 2;", "}", "export const implementation = {", "  double: (n: number) => n + n,", "};", ""].join("\n");
  assert.deepEqual(
    [...new Map(mutantsOf(source).map((mutant) => [mutant.function, mutant.operation]))],
    [["LIMIT", false], ["half", false], ["double", true]],
  );
});

test("two mutants of one function with the same change differ in their occurrence, in the order of the source", () => {
  const source = "const f = (a: number) => a + a + a;\nconst g = (a: number) => a + a;\n";
  const found = mutantsOf(source).map((mutant) => [mutant.function, mutant.occurrence, mutant.source]);
  assert.equal(found.length, 3);
  assert.deepEqual(new Map(found.map(([name, occurrence, changed]) => [`${String(name)} ${String(occurrence)}`, changed])), new Map([
    ["f 1", "const f = (a: number) => a - a + a;\nconst g = (a: number) => a + a;\n"],
    ["f 2", "const f = (a: number) => a + a - a;\nconst g = (a: number) => a + a;\n"],
    ["g 1", "const f = (a: number) => a + a + a;\nconst g = (a: number) => a - a;\n"],
  ]));
});
