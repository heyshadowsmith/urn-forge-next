import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRiskMap, ConfigError } from "./config.ts";
import { reportOf, SECTION_4_CONFIG, unitOf } from "./fixture.ts";
import { readReport, serialize } from "./report.ts";
import { complexity, exportedNames, typeOnly } from "./ts-analysis.ts";

test("a bad risk map is refused", () => {
  assert.throws(() => parseRiskMap("version: 2\n"), ConfigError);
  assert.throws(() => parseRiskMap("a: [\n"), ConfigError);
  const refused = (from: string, to: string, reason: RegExp): void => {
    assert.ok(SECTION_4_CONFIG.includes(from), from);
    assert.throws(() => parseRiskMap(SECTION_4_CONFIG.replace(from, to)), (error) => error instanceof ConfigError && reason.test(error.message));
  };
  refused("version: 1", "version: 2", /\/version Must be at most 1/);
  refused("version: 1", "version: 1\nextra: 1", /\/extra Must not be here/);
  refused("  5: [", "  6: [", /\/tiers\/6 /);
  refused("logic_lines:", "logic-lines:", /\/occurrence\/logic-lines Must not be here/);
  refused("[1, 12]", "[1]", /\/bands\/auto Must have at least 2 items/);
  refused("[1, 12]", "[0, 12]", /\/bands\/auto\/0 Must be at least 1/);
});

test("a risk map whose pattern of concurrent code is not a regular expression is refused by name", () => {
  const map = SECTION_4_CONFIG.replace(/concurrency_patterns: \[[^\n]*/, 'concurrency_patterns: ["a", "lock("]');
  assert.throws(() => parseRiskMap(map), /has an invalid concurrency pattern: lock\(/);
});

test("only a report that the scan wrote is read back", () => {
  const report = reportOf({ units: [{ ...unitOf("a.ts", 4), D: 4 }] });
  assert.deepEqual(readReport(serialize(report)), report);
  assert.throws(() => readReport('{ "verdict": "auto" }'));
  assert.throws(() => readReport(serialize({ ...report, risk: -1 })));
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
