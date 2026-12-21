import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRiskMap, ConfigError } from "./config.ts";
import { complexity, exportedNames, typeOnly } from "./ts-analysis.ts";

test("a bad risk map is refused", () => {
  assert.throws(() => parseRiskMap("version: 2\n"), ConfigError);
  assert.throws(() => parseRiskMap("a: [\n"), ConfigError);
});

test("complexity counts decisions, and exports are listed", () => {
  assert.equal(complexity("a.ts", "if (a && b) { x(); } else { y = c ? 1 : 2; }"), 3);
  assert.deepEqual([...exportedNames("a.ts", "export const a = 1;\nexport function b() {}\nconst c = 1;\nexport { c as d };\nexport default a;\n")].sort(), ["a", "b", "d", "default"]);
});

test("a module of only types has no runtime code", () => {
  assert.equal(typeOnly("a.ts", 'import type { X } from "./x.ts";\nexport interface A { x: X }\nexport type B = A;\nexport type { X };\ndeclare const c: number;\n'), true);
  assert.equal(typeOnly("a.ts", "export type B = 1;\nexport const c = 1;\n"), false);
  assert.equal(typeOnly("a.ts", ""), false);
  assert.equal(typeOnly("a.js", "export {};\n"), false);
});
