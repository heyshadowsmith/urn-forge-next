import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { stringify } from "yaml";
import { differenceAt, gaveLines, pathText, shown } from "./difference.ts";
import { Decimal } from "../contracts/runtime.ts";
import { everyCommand, generateAll, GENERATED } from "../shell/tally.ts";

const URN = "urn:acme:lamps";
const CORE = "urn:urn-smith:core";
const RULE = "urn:urn-smith:scenario-checking:rule:";

const about = { description: "A part of the lamps", intent: "Gives the test a part" };
const object = (properties: Record<string, unknown>, required = Object.keys(properties), rules: unknown[] = []) => ({ ...about, type: "object", "type-parameters": "none", properties, rules: [{ [`${CORE}:rule:required-properties`]: { properties: required } }, ...rules] });
const operation = (input: string, ...outputs: Record<string, unknown>[]) => ({ ...about, "type-parameters": "none", input: `${URN}:definition:${input}`, outputs, rules: "none" });
const result = (value: unknown, name = "result", when = "always") => ({ [name]: { value, rules: "none", when } });

const CONTRACT = {
  contract: { namespace: "acme", domain: "lamps", version: "1.0.0", ...about },
  uses: { [CORE]: "0.1.0" },
  definitions: {
    lamp: object({ on: "boolean", hours: "decimal", note: "string" }, ["on", "hours"], [{ [`${URN}:rule:rested`]: "none" }]),
    "lamp-input": object({ value: `${URN}:definition:lamp` }),
    number: object({ n: "decimal" }),
    pair: { ...about, type: "object", "type-parameters": { first: "any", second: "any" }, properties: { first: "first", second: "second" }, rules: "none" },
  },
  rules: { rested: { ...about, "applies-to": ["object"], check: `${URN}:operation:rested-check`, "failure-message": "Must be off after 100 hours", fix: "Turn the lamp off", severity: "error" } },
  operations: {
    "rested-check": operation("lamp-input", result("boolean")),
    "is-negative": operation("number", result("boolean")),
    "is-zero": operation("number", result("boolean")),
    size: operation("number", result("decimal", "below", `${URN}:operation:is-negative`), result("decimal", "none", `${URN}:operation:is-zero`), result("decimal", "above", "otherwise")),
    list: operation("number", result({ [`${CORE}:definition:list-of`]: { t: "decimal" } })),
    mixed: operation("number", result({ [`${URN}:definition:pair`]: { second: "string", first: "decimal" } })),
    lamp: operation("number", result(`${URN}:definition:lamp`)),
    sign: operation("number", result("decimal", "negative", `${URN}:operation:is-negative`), result("decimal", "positive", "otherwise")),
  },
};

const IMPLEMENTATION = `import type { LampsImplementation } from "./lamps.generated.ts";
import { Decimal, Failure } from "./runtime.ts";

export const implementation: LampsImplementation = {
  restedCheck: ({ value }) => !(value.on && value.hours.compare(Decimal.of("100")) > 0),
  isNegative: ({ n }) => n.compare(Decimal.of("0")) < 0,
  isZero: ({ n }) => n.compare(Decimal.of("0")) === 0,
  size: { below: ({ n }) => n, none: ({ n }) => n, above: ({ n }) => n },
  list: ({ n }) => {
    if (n.compare(Decimal.of("9")) > 0) throw new Failure("${URN}:operation:list", "too many");
    return [n, n.add(n)];
  },
  mixed: ({ n }) => ({ first: n, second: "5" }),
  lamp: ({ n }) => ({ on: true, hours: n }),
  sign: { negative: ({ n }) => n, positive: ({ n }) => n },
};
`;

const doc = (text: string): string => `\n      """\n${text.split("\n").map((line) => `      ${line}`).join("\n")}\n      """`;

interface Told {
  when: string;
  input: string;
  then: string;
  expected?: string;
}

const SCENARIOS: [string, Told, string, string, string[]][] = [
  ["a wrong value", { when: "lamp", input: "n: 41", then: 'the output is "result"', expected: "on: true\nhours: 42" }, "Scenario", "passing-scenario", ["  gave: { on: true, hours: 41 }", "  at /hours: gave 41, expected 42"]],
  ["a missing item", { when: "list", input: "n: 2", then: 'the output is "result"', expected: "- 2\n- 4\n- 6" }, "Scenario", "passing-scenario", ["  gave: [2, 4]", "  at /2: gave nothing, expected 6"]],
  ["a wrong decision", { when: "rested-check", input: "value:\n  on: false\n  hours: 1", then: 'the output is "result"', expected: "false" }, "Scenario", "passing-scenario", ["  gave: true", "  expected: false"]],
  ["a different output", { when: "sign", input: "n: 3", then: 'the output is "negative"', expected: "3" }, "Scenario", "passing-scenario", ["  gave: the output positive"]],
  ["a different output of three", { when: "size", input: "n: 3", then: 'the output is "below"', expected: "3" }, "Scenario", "passing-scenario", ["  gave: the output above"]],
  ["an output where the run must fail", { when: "list", input: "n: 2", then: "the run fails" }, "Scenario", "passing-scenario", ["  gave: [2, 4]"]],
  ["a value that breaks a rule of its output", { when: "lamp", input: "n: 500", then: 'the output is "result"', expected: "on: false\nhours: 500" }, "Scenario", "output-keeps-rules", ["  cause: Must be off after 100 hours"]],
  ["an empty property", { when: "rested-check", input: "value:\n  on: true\n  hours: 1\n  note:", then: 'the output is "result"', expected: "true" }, "When", "step-value-fits-type", ["  cause: /value/note: Must be a string"]],
  ["a misspelled key", { when: "rested-check", input: "value:\n  on: true\n  hours: 1\n  not: x", then: 'the output is "result"', expected: "true" }, "When", "step-value-fits-type", ["  cause: /value/not: Must not be here, because the object has only on, hours and note"]],
  ["a missing key", { when: "list", input: "{}", then: "the run fails" }, "When", "step-value-fits-type", ["  cause: /n: Must have n"]],
  ["text that is not YAML", { when: "list", input: "n: [", then: "the run fails" }, "When", "step-value-fits-type", ["  cause: Flow sequence in block collection must be sufficiently indented and end with a ] at line 1, column 5"]],
  ["a number that is not plain", { when: "list", input: "n: 1e3", then: "the run fails" }, "When", "plain-number", ["  cause: 1e3 is not a plain number"]],
  ["an alias in its own value", { when: "list", input: "n: &a\n  - *a", then: "the run fails" }, "When", "step-value-fits-type", ["  cause: The alias *a is inside the value that it names"]],
  ["an output that is not there", { when: "list", input: "n: 2", then: 'the output is "total"', expected: "2" }, "Then", "step-value-fits-type", ["  allowed: result", "  fix: Write one of the allowed names", "  cause: The operation has no output total"]],
  ["a word in a list of decimals", { when: "list", input: "n: 2", then: 'the output is "result"', expected: "- 2\n- hello" }, "Then", "step-value-fits-type", ["  cause: /1: Must be a decimal"]],
  ["expected text that is not YAML", { when: "list", input: "n: 2", then: 'the output is "result"', expected: "*b" }, "Then", "step-value-fits-type", ["  cause: Unresolved alias (the anchor must be set before the alias): b"]],
  ["an input that another rule refuses", { when: "rested-check", input: "value:\n  on: true", then: `the input is refused by "${URN}:rule:rested"` }, "Then", "step-value-fits-type", [`  cause: ${CORE}:rule:required-properties refuses it, and not ${URN}:rule:rested`]],
  ["an input that no rule refuses", { when: "list", input: "n: 2", then: `the input is refused by "${URN}:rule:rested"` }, "Then", "step-value-fits-type", [`  cause: ${URN}:rule:rested does not refuse it`]],
];

const PASSING: Told[] = [
  { when: "list", input: "n: 5", then: 'the output is "result"', expected: '- "5"\n- 10' },
  { when: "mixed", input: "n: 5", then: 'the output is "result"', expected: 'first: "5"\nsecond: "5"' },
];

const REFUSING: Told = { when: "rested-check", input: "value:\n  on: true\n  hours: 150", then: 'the output is "result"', expected: "false" };

const scenario = (name: string, { when, input, then, expected }: Told): string => `
  Scenario: ${name}
    When I run "${URN}:operation:${when}" with:${doc(input)}
    Then ${then}${expected === undefined ? "" : `:${doc(expected)}`}
`;

const CHECKED = `
  Scenario: a value that its definition accepts
    When I check a "${URN}:definition:lamp" with:${doc("on: false\nhours: 1")}
    Then the value is refused by "${URN}:rule:rested"
`;

let folder = "";
let output: string[] = [];

const problemOf = (path: string, name: string, step: string): string[] => {
  const lines = features.get(path)!.split("\n");
  const from = lines.indexOf(`  Scenario: ${name}`);
  const line = step === "Scenario" ? from : lines.findIndex((text, index) => index > from && text.trimStart().startsWith(step));
  const at = output.findIndex((text) => text.startsWith(`${join(folder, "lamps.features", path)}:${String(line + 1)} `));
  const rest = output.slice(at + 1);
  const end = rest.findIndex((text) => !text.startsWith("  "));
  return at < 0 ? [] : [output[at]!, ...rest.slice(0, end)];
};

const features = new Map<string, string>();

before(() => {
  mkdirSync(GENERATED, { recursive: true });
  folder = mkdtempSync(join(GENERATED, "lamps-"));
  writeFileSync(join(folder, "lamps.contract.yaml"), stringify(CONTRACT, { aliasDuplicateObjects: false }));
  writeFileSync(join(folder, "lamps.implementation.ts"), IMPLEMENTATION);
  mkdirSync(join(folder, "lamps.features"));
  const told: [string, Told][] = [...SCENARIOS.map(([name, scene]): [string, Told] => [name, scene]), ...PASSING.map((scene, index): [string, Told] => [`passes ${String(index)}`, scene]), ["a check of a broken value", REFUSING]];
  for (const name of Object.keys(CONTRACT.operations)) {
    const text = `Feature: ${name}\n${told.filter(([, { when }]) => when === name).map(([title, scene]) => scenario(title, scene)).join("")}${name === "rested-check" ? CHECKED : ""}`;
    features.set(`${name}.feature`, text);
    writeFileSync(join(folder, "lamps.features", `${name}.feature`), text);
  }
  const built = generateAll(folder, folder);
  assert.equal(built.status, 0, built.stdout);
  output = everyCommand(folder).stdout.split("\n");
});

after(() => {
  rmSync(folder, { recursive: true, force: true });
});

for (const [name, { when }, step, rule, details] of SCENARIOS) {
  test(`${name} gives its cause`, () => {
    const lines = problemOf(`${when}.feature`, name, step);
    assert.match(lines[0] ?? output.join("\n"), new RegExp(` error: breaks ${RULE}${rule}$`, "u"));
    assert.deepEqual(lines.slice(3), details);
  });
}

const FIXES: [string, string, string, string][] = [
  ["a different output", "sign", "Scenario", "Change isNegative, which picks the output, so that it gives what the scenario expects, or correct the scenario when the contract says otherwise"],
  ["a different output of three", "size", "Scenario", "Change isNegative or isZero, which picks the output, so that it gives what the scenario expects, or correct the scenario when the contract says otherwise"],
  ["an input that another rule refuses", "rested-check", "Then", `Write ${CORE}:rule:required-properties in place of ${URN}:rule:rested, or change the value of the When step`],
  ["a misspelled key", "rested-check", "When", "Change the doc string at /value/not: Remove the key, or use the name of a key that the object has"],
];

for (const [name, when, step, fix] of FIXES) {
  test(`${name} gives a fix that names what to change`, () => {
    assert.equal(problemOf(`${when}.feature`, name, step)[2], `  fix: ${fix}`);
  });
}

test("a value in a generic output is read with the types of its arguments, by name", () => {
  for (const [index, { when }] of PASSING.entries()) assert.deepEqual(problemOf(`${when}.feature`, `passes ${String(index)}`, "Scenario"), []);
  assert.equal(output.some((line) => line.includes("mixed.feature")), false);
});

test("a check that gets a value that breaks its rule tells to write the scenario of the refusal", () => {
  assert.deepEqual(problemOf("rested-check.feature", "a check of a broken value", "When").slice(2), [
    `  fix: Change restedCheck in the implementation, which decides the rule, or correct the scenario: Write the steps When I check a "${URN}:definition:lamp" with: and Then the value is refused by "${URN}:rule:rested", because the check never gets a value that breaks its rule`,
    "  cause: /value: Must be off after 100 hours",
  ]);
  assert.match(problemOf("rested-check.feature", "an empty property", "When")[2] ?? "", /fix: Change the doc string/u);
});

test("a value that its definition accepts says so", () => {
  assert.deepEqual(problemOf("rested-check.feature", "a value that its definition accepts", "Then").slice(3), [`  cause: ${URN}:rule:rested does not refuse it`]);
});

const d = (text: string): Decimal => Decimal.of(text);

test("the first difference of two values has its path", () => {
  assert.equal(differenceAt({ a: [d("1.0")], b: "x" }, { b: "x", a: [d("1")] }), undefined);
  const cases: [unknown, unknown, string][] = [
    [d("1"), d("2"), ""],
    [d("1"), "1", ""],
    ["1", d("1"), ""],
    [{}, d("1"), ""],
    [[], {}, ""],
    [{}, [], ""],
    [{ a: 1 }, null, ""],
    [null, {}, ""],
    [true, false, ""],
    [{ a: "x" }, {}, "/a"],
    [{}, { a: "x" }, "/a"],
    [{ a: undefined }, {}, "/a"],
    [{ a: [{ b: "x" }, { b: "y" }] }, { a: [{ b: "x" }, { b: "z" }] }, "/a/1/b"],
    [["x"], ["x", "y"], "/1"],
  ];
  for (const [left, right, path] of cases) assert.equal(pathText(differenceAt(left, right) ?? ["same"]), path, JSON.stringify([left, right]));
});

test("a value is written as flow YAML that keeps each digit, and is cut after 500 characters", () => {
  assert.equal(shown({ "a-b": d("0.10"), "1 c": ["5", d("5"), true], d: {}, e: [] }), '{ a-b: 0.1, "1 c": ["5", 5, true], d: {}, e: [] }');
  assert.equal(shown("a\nb"), '"a\\nb"');
  assert.equal(shown("a".repeat(498)), `"${"a".repeat(498)}"`);
  assert.equal(shown("a".repeat(499)), `"${"a".repeat(499)}…`);
  assert.deepEqual(gaveLines({ a: "x" }, {}, ["a"]), ['  gave: { a: "x" }', '  at /a: gave "x", expected nothing']);
});
