import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { run, scenario, tallyImplementation, withFilledTally } from "../shell/tally.ts";

const RULE = "urn:urn-smith:scenario-checking:rule:";
const DOUBLES = `${scenario("double", "0", "result", "0")}${scenario("double", "2", "result", "4")}`;
const IMPORT = 'import { Decimal } from "./runtime.ts";\n';
const COUNTER = "const count = (() => { let calls = 0; return () => { calls = calls + 1; return calls; }; })();\n";
const SAME = "Must give the same output each time for the same input";
const FROZEN = "  cause: Cannot assign to read only property 'n' of object '[object Object]'";

const tested = (helpers: string, double: string): { status: number | null; problems: string[]; causes: string[]; out: string } => {
  let found = { status: null as number | null, problems: [] as string[], causes: [] as string[], out: "" };
  withFilledTally(tallyImplementation(IMPORT + helpers, double), DOUBLES, (folder) => {
    const { status, stdout } = run("test", folder);
    const lines = stdout.split("\n");
    const problems = lines.filter((line) => line.includes(": breaks ") && !line.endsWith(":killed-mutant")).map((line) => line.replace(`${join(folder, "tally.features")}/`, "").replace(`${folder}/`, "").replace(RULE, ""));
    found = { status, problems, causes: lines.filter((line) => line.startsWith("  cause: ")), out: stdout };
  });
  return found;
};

const atEach = (rule: string): string[] => [3, 13].map((line) => `double.feature:${String(line)} error: breaks ${rule}`);

for (const [how, write] of [
  ["an alias", "const alias = kept; alias.n = alias.n + 1;"],
  ["Object.assign", "Object.assign(kept, { n: kept.n + 1 });"],
] as const) {
  test(`a write to a top-level value through ${how} throws in test, and the problem has the cause`, () => {
    const found = tested("const kept = { n: 0 };\n", `(input) => { ${write} return input.n.add(input.n) as never; }`);
    assert.equal(found.status, 1);
    assert.deepEqual(found.problems, atEach("implementation-returns"), found.out);
    assert.deepEqual(found.causes, [FROZEN, FROZEN]);
  });
}

test("an implementation that counts its calls in a closure gives a second output for the same input, which breaks same-output", () => {
  const found = tested(COUNTER, "(input) => (count() > 1 ? input.n : input.n.add(input.n)) as never");
  assert.equal(found.status, 1);
  assert.deepEqual(found.problems, [atEach("same-output")[1]], found.out);
  assert.ok(found.out.includes(`\n  ${SAME}\n`), found.out);
});

test("an implementation that keeps a value in a top-level Map breaks same-output", () => {
  const helpers = "const seen = new Map<string, number>();\nconst seenBefore = (key: string): boolean => { const map = seen; const found = map.has(key); map.set(key, 1); return found; };\n";
  const found = tested(helpers, '(input) => (seenBefore("n") ? Decimal.of("1") : input.n.add(input.n)) as never');
  assert.deepEqual(found.problems, atEach("same-output"), found.out);
});

test("an implementation that throws in only one of two calls breaks same-output", () => {
  const later = tested(COUNTER, '(input) => { if (count() > 1) throw new Error("again"); return input.n.add(input.n) as never; }');
  assert.deepEqual(later.problems, atEach("same-output"), later.out);
  const first = tested(COUNTER, '(input) => { if (count() === 1) throw new Error("first"); return input.n.add(input.n) as never; }');
  assert.deepEqual(first.problems, atEach("same-output"), first.out);
});

test("an implementation that throws a different error in each of two calls breaks same-output", () => {
  const found = tested(COUNTER, "() => { throw new Error(`call ${String(count())}`); }");
  assert.deepEqual(found.problems, atEach("same-output"), found.out);
});

test("the property run also makes each call two times, and gives the input whose output changed", () => {
  const found = tested(COUNTER, '(input) => { const again = count() > 1; return (again && input.n.compare(Decimal.of("50")) > 0 ? Decimal.of("1") : input.n.add(input.n)) as never; }');
  assert.deepEqual(found.problems, ["tally.contract.yaml#/operations/double error: breaks same-output"], found.out);
  assert.match(found.out, /\n {2}input: \{ n: \d+ \}\n/u);
});

test("an implementation that changes its input throws, and the problem has the cause", () => {
  const found = tested("", '(input) => { Object.assign(input, { n: Decimal.of("1") }); return input.n.add(input.n) as never; }');
  assert.deepEqual(found.problems, atEach("implementation-returns"), found.out);
  assert.deepEqual(found.causes, [FROZEN, FROZEN]);
});

test("an implementation can use a top-level regular expression with the g flag, but not keep its lastIndex between calls", () => {
  const helpers = "const ZEROS = { all: /0/gu };\n";
  const replaced = tested(helpers, '(input) => Decimal.of(input.n.add(input.n).toString().replace(ZEROS.all, "0")) as never');
  assert.deepEqual([replaced.status, replaced.problems], [0, []], replaced.out);
  const kept = tested(helpers, '(input) => (ZEROS.all.test("0") ? input.n.add(input.n) : Decimal.of("1")) as never');
  assert.deepEqual(kept.problems, atEach("same-output"), kept.out);
});

test("a function can change the values that it makes, and an implementation can read its top-level values", () => {
  const found = tested('const TIMES = { two: "2" };\n', "(input) => { const parts = [Decimal.of(TIMES.two)]; parts.push(input.n); return parts.reduce((left, right) => left.multiply(right)) as never; }");
  assert.deepEqual([found.status, found.problems], [0, []], found.out);
});
