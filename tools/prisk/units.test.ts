import assert from "node:assert/strict";
import { test } from "node:test";
import { classifier } from "./classify.ts";
import { parseRiskMap, ConfigError } from "./config.ts";
import { diffCoverage, parseLcov } from "./coverage.ts";
import { dependencyChanges, dependencyOccurrence, manifestOf } from "./deps.ts";
import { SECTION_4_CONFIG } from "./fixture.ts";
import { gitignoreMatcher } from "./globs.ts";
import { logicLines } from "./logic-lines.ts";
import { flagFlips, parseRegistry } from "./registry.ts";
import { complexity, exportedNames, typeOnly } from "./ts-analysis.ts";

test("globs follow gitignore rules, with later negations winning", () => {
  const match = gitignoreMatcher(["tools/**", "!**/*.test.ts", "*.md", "/risk-map.yml"]);
  assert.equal(match("tools/a.ts"), true);
  assert.equal(match("tools/a.test.ts"), false);
  assert.equal(match("deep/down/README.md"), true);
  assert.equal(match("risk-map.yml"), true);
  assert.equal(match("nested/risk-map.yml"), false);
});

test("the earliest Surface wins, and unmatched paths fall back to code at tier 3", () => {
  const map = parseRiskMap(SECTION_4_CONFIG);
  const c = classifier(map, [], () => undefined);
  assert.deepEqual(c.surface("db/migrations/1.sql"), { surface: "schema", matched: true });
  assert.deepEqual(c.surface("services/auth/a.test.ts"), { surface: "code", matched: true });
  assert.deepEqual(c.surface("scripts/x.py"), { surface: "code", matched: false });
  assert.deepEqual(c.tier("services/auth/a.ts"), { tier: 5, matched: true });
  assert.deepEqual(c.tier("scripts/x.py"), { tier: 3, matched: false });
});

test("instruction files include what AGENTS.md imports", () => {
  const map = parseRiskMap(`${SECTION_4_CONFIG.replace("surfaces:\n", 'surfaces:\n  instruction: ["AGENTS.md"]\n')}instruction_imports: true\n`);
  const files: Record<string, string> = { "AGENTS.md": "@docs/rules.md\n", "docs/rules.md": "# Rules\n", "docs/other.md": "" };
  const c = classifier(map, Object.keys(files), (p) => files[p]);
  assert.equal(c.surface("docs/rules.md").surface, "instruction");
  assert.equal(c.surface("docs/other.md").surface, "docs");
});

test("a bad risk map is refused", () => {
  assert.throws(() => parseRiskMap("version: 2\n"), ConfigError);
  assert.throws(() => parseRiskMap("a: [\n"), ConfigError);
});

test("logic lines skip blanks, comments and pure formatting", () => {
  const head = "const a = 1;\n\nconst b=2;\nconst c = 3;\n";
  const base = "const a = 1;\nconst b = 2;\n";
  const result = logicLines({
    path: "x.ts",
    oldPath: "x.ts",
    status: "M",
    binary: false,
    base,
    head,
    added: [{ number: 2, text: "" }, { number: 3, text: "const b=2;" }, { number: 4, text: "const c = 3;" }],
    deleted: [{ number: 2, text: "const b = 2;" }],
  });
  assert.equal(result.count, 1);
  const python = logicLines({ path: "a.py", oldPath: "a.py", status: "A", binary: false, head: "# note\nx = 1\n", added: [{ number: 1, text: "# note" }, { number: 2, text: "x = 1" }], deleted: [] });
  assert.equal(python.count, 1);
});

test("dependency changes set Occurrence", () => {
  const m = (deps: Record<string, string>) => JSON.stringify({ dependencies: deps });
  assert.equal(dependencyOccurrence(dependencyChanges(m({ a: "^1.0.0" }), m({ a: "^1.1.0" }))), 3);
  assert.equal(dependencyOccurrence(dependencyChanges(m({ a: "^1.0.0" }), m({ a: "^2.0.0" }))), 4);
  assert.equal(dependencyOccurrence(dependencyChanges(m({}), m({ b: "1" }))), 4);
  assert.equal(dependencyOccurrence(dependencyChanges(m({}), m({ a: "1", b: "1", c: "1", d: "1", e: "1", f: "1" }))), 5);
  assert.equal(dependencyOccurrence(dependencyChanges(m({ a: "1" }), m({ a: "1" }))), undefined);
  assert.equal(manifestOf("web/package-lock.json"), "web/package.json");
});

test("diff coverage counts only executable changed lines", () => {
  const coverage = parseLcov("SF:/repo/a.ts\nDA:1,1\nDA:2,0\nend_of_record\n", "/repo");
  assert.equal(diffCoverage(coverage, "a.ts", [1, 2, 3]), 50);
  assert.equal(diffCoverage(coverage, "a.ts", [3]), 100);
  assert.equal(diffCoverage(coverage, "b.ts", [1]), undefined);
});

test("flag flips are off-to-on changes", () => {
  const base = parseRegistry("a:\n  default: off\nb:\n  default: off\n");
  const head = parseRegistry("a:\n  default: on\nb:\n  default: off\n");
  assert.deepEqual(flagFlips(base, head), ["a"]);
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
