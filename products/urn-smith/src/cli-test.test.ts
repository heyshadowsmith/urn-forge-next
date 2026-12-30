import assert from "node:assert/strict";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkScenarios, everyCommand, generateAll, withoutKept } from "./shell/tally.ts";

const at = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));
const GENERATED = at("generated");
const RULE = "urn:urn-smith:scenario-checking:rule";

let out = "";
let checked = { stdout: "", status: 0 as number | null };
let tested = { stdout: "", status: 0 as number | null };

before(() => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "scenarios-"));
  cpSync(at("fixtures/scenarios"), out, { recursive: true });
  const built = generateAll(out, out);
  assert.equal(built.status, 0, built.stdout);
  checked = checkScenarios(out);
  tested = everyCommand(out);
});

after(() => {
  rmSync(out, { recursive: true, force: true });
});

const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
const feature = (operation: string): string => join(out, "grading.features", `${operation}.feature`);
const lineOf = (path: string, text: string): string => {
  const index = readFileSync(path, "utf8").split("\n").findIndex((line) => line.includes(text));
  assert.ok(index >= 0, `${text} is not in ${path}`);
  return `${path}:${String(index + 1)}`;
};
const contractAt = (path: string): string => `${join(out, "grading.contract.yaml")}#${path}`;
const reports = (output: string, place: string, rule: string): void => {
  assert.match(output, new RegExp(`^${escaped(place)} error: breaks ${escaped(`${RULE}:${rule}`)}\\n {2}.+\\n(?: {2}(?:found|allowed): .+\\n)*  ${rule === "step-value-fits-type" ? "cause" : "fix"}: .+$`, "mu"), output);
};
const reportsBoth = (place: string, rule: string): void => {
  reports(checked.stdout, place, rule);
  reports(tested.stdout, place, rule);
};
const unreported = (output: string, operation: string): void => {
  assert.doesNotMatch(output, new RegExp(`${escaped(`${operation}.feature`)}|operations/${escaped(operation)}\\b`, "u"), output);
};

test("an operation whose scenarios use each step but the failed run, and pass, gives no problem", () => {
  assert.notEqual(tested.status, 2, "test is not a command");
  unreported(checked.stdout, "double");
  unreported(tested.stdout, "double");
});

test("the commands fail when the features have a problem", () => {
  assert.equal(checked.status, 1);
  assert.equal(tested.status, 1);
});

test("a step that is not one of the six is refused at its line", () => {
  reportsBoth(lineOf(feature("triple"), "When I triple"), "known-step");
});

test("a step with no doc string where it needs one is refused at its line", () => {
  reportsBoth(lineOf(feature("tenfold"), 'Then the output is "result":'), "scenario-shape");
});

test("an implementation that gives another value than the scenario fails the scenario", () => {
  reports(tested.stdout, lineOf(feature("increment"), "Scenario:"), "passing-scenario");
});

test("an implementation that breaks a rule of its output fails the scenario as a contract violation", () => {
  reports(tested.stdout, lineOf(feature("decrement"), "Scenario:"), "output-keeps-rules");
});

test("an implementation that is not written yet is reported once, at the implementation file", () => {
  reports(tested.stdout, join(out, "grading.implementation.ts"), "implementation-present");
});

test("an implementation that throws fails the scenario", () => {
  reports(tested.stdout, lineOf(feature("cube"), "Scenario:"), "implementation-returns");
});

test("an expected value that is not filled in is refused at its step", () => {
  reportsBoth(lineOf(feature("largest"), "Then the output is"), "filled-scenario");
});

test("an input that is not filled in is refused at its step", () => {
  reportsBoth(lineOf(feature("smallest"), "When I run"), "filled-input");
});

test("an output of an operation of the implementation that no scenario covers is a gap", () => {
  reportsBoth(contractAt("/operations/difference/outputs/1"), "covered-output");
});

test("a condition with no scenario for one of its two answers is a gap", () => {
  reportsBoth(contractAt("/operations/is-ahead"), "covered-condition");
  assert.doesNotMatch(checked.stdout, /operations\/is-in-order\b/u, checked.stdout);
});

test("an expected value that breaks the rules of its output is refused at its step", () => {
  reportsBoth(lineOf(feature("quadruple"), "Then the output is"), "step-value-fits-type");
});

test("an expected output that the conditions do not pick fails the scenario, which only test can see", () => {
  const text = readFileSync(feature("order"), "utf8").split("\n");
  const place = `${feature("order")}:${String(text.indexOf("  Scenario: 1 is not second to 2") + 1)}`;
  reports(tested.stdout, place, "passing-scenario");
  unreported(checked.stdout, "order");
});

test("an operation whose outputs each have a filled scenario is no gap", () => {
  assert.doesNotMatch(checked.stdout, /operations\/(order|double)\b/u, checked.stdout);
  assert.doesNotMatch(checked.stdout, /operations\/difference\/outputs\/0/u, checked.stdout);
});

test("an implementation that breaks a rule of its output for a generated input fails the property run", () => {
  reports(tested.stdout, contractAt("/operations/shrink"), "generated-inputs-pass");
  assert.match(tested.stdout, new RegExp(`^${escaped(contractAt("/operations/shrink"))} error: breaks .+\\n {2}.+\\n {2}fix: When the input below makes no sense, add a rule to the contract that refuses it. Otherwise add a scenario for it and fix the implementation\\n {2}cause: Must be at least 0\\n {2}input: \\{ n: 0 \\}$`, "mu"), tested.stdout);
});

test("the property run tries each operation, also one whose scenarios fail, and check scenarios never runs it", () => {
  const places = tested.stdout.split("\n").filter((line) => line.endsWith(`${RULE}:generated-inputs-pass`)).map((line) => line.split(" ")[0]);
  assert.deepEqual(places, ["cube", "shrink"].map((name) => contractAt(`/operations/${name}`)));
  assert.doesNotMatch(checked.stdout, /generated-inputs-pass/u);
});

test("a change to the implementation that no scenario catches is a surviving mutant at its line", () => {
  reports(tested.stdout, lineOf(join(out, "grading.implementation.ts"), "next:"), "killed-mutant");
  assert.match(tested.stdout, new RegExp(`^${escaped(lineOf(join(out, "grading.implementation.ts"), "next:"))} error: breaks .+\\n {2}.+\\n {2}fix: Add a scenario of next with this input, or one like it, and the answer that the contract gives\\n {2}change: \`>=\` to \`>\`\\n {2}input: \\{ n: 100 \\}$`, "mu"), tested.stdout);
  assert.doesNotMatch(checked.stdout, /killed-mutant/u);
});

test("an operation whose scenarios fail is left out of the changed code, but not out of the property run", () => {
  const lines = tested.stdout.split("\n");
  const placesOf = (rule: string): string[] => lines.filter((line) => line.endsWith(` ${RULE}:${rule}`)).map((line) => line.split(" ")[0] ?? "");
  assert.deepEqual([...new Set(placesOf("killed-mutant"))], [lineOf(join(out, "grading.implementation.ts"), "next:")]);
  assert.deepEqual(placesOf("generated-inputs-pass"), ["cube", "shrink"].map((name) => contractAt(`/operations/${name}`)));
  assert.equal(placesOf("implementation-present").length, 1);
});

const NIGHTS = `contract:
  namespace: acme
  domain: nights
  version: 1.0.0
  description: The nights of a hotel in Prague
  intent: Gives the test an operation that needs a time zone
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  night:
    description: The season of a night
    intent: Gives the test an input
    type: object
    type-parameters: none
    properties:
      summer: boolean
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - summer
rules: none
operations:
  midnight:
    description: The first instant of a night
    intent: Gives the test a call of a zone operation
    type-parameters: none
    input: urn:acme:nights:definition:night
    outputs:
      - instant:
          value: urn:urn-smith:core:definition:timestamp
          rules: none
          when: always
    rules: none
`;
const MIDNIGHT = `Feature: midnight
  The first instant of a night.

  Scenario: The first night of 2027
    When I run "urn:acme:nights:operation:midnight" with:
      """
      summer: false
      """
    Then the output is "instant":
      """
      seconds: 1798758000
      """

  Scenario: The first night of July 2027
    When I run "urn:acme:nights:operation:midnight" with:
      """
      summer: true
      """
    Then the output is "instant":
      """
      seconds: 1814392800
      """
`;
const PRAGUE = `import { date, ZoneSchema } from "./core.generated.ts";
import type { NightsImplementation } from "./nights.generated.ts";
import { parseOrFail } from "./runtime.ts";

export const implementation: NightsImplementation = {
  midnight: ({ summer }) => date({ text: summer ? "2027-07-01" : "2027-01-01", zone: parseOrFail(ZoneSchema, "Europe/Prague", "urn:acme:nights:operation:midnight") }),
};
`;

test("a folder with no generated files is reported as generated-files-present at each generated file, not as implementation-present", () => {
  const bare = mkdtempSync(join(GENERATED, "unbuilt-"));
  try {
    cpSync(at("fixtures/scenarios"), bare, { recursive: true });
    rmSync(join(bare, "grading.implementation.ts"));
    const result = everyCommand(bare);
    assert.equal(result.status, 1);
    reports(result.stdout, join(bare, "grading.generated.ts"), "generated-files-present");
    assert.match(result.stdout, new RegExp(`^ {2}fix: Run urn-smith generate code --out ${escaped(bare)} ${escaped(bare)}$`, "mu"));
    assert.doesNotMatch(result.stdout, /implementation-present/u);
  } finally {
    rmSync(bare, { recursive: true, force: true });
  }
});

test("a domain that calls a zone operation in a folder with no time zone data is reported one time, and a second build adds the data", () => {
  const folder = mkdtempSync(join(GENERATED, "zones-"));
  const data = join(folder, "time-zone-data.generated.ts");
  try {
    writeFileSync(join(folder, "nights.contract.yaml"), NIGHTS);
    assert.equal(generateAll(folder, folder).status, 0);
    assert.ok(statSync(data).size < 1000);
    mkdirSync(join(folder, "nights.features"), { recursive: true });
    writeFileSync(join(folder, "nights.features/midnight.feature"), MIDNIGHT);
    writeFileSync(join(folder, "nights.implementation.ts"), PRAGUE);
    const before = everyCommand(folder);
    assert.equal(before.stdout, `${data} error: breaks ${RULE}:generated-files-current\n  Must hold the data of every time zone, because the contract or its implementation now uses time zones\n  found: only UTC\n  fix: Run urn-smith generate code --out ${folder} ${folder}\n`);
    assert.equal(withoutKept(generateAll(folder, folder).stdout), `wrote ${data}\n`);
    assert.ok(statSync(data).size > 50_000);
    const after = everyCommand(folder);
    assert.equal(after.status, 0, after.stdout);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("the examples, copied and built into their own folder, pass test with no output", () => {
  const copy = mkdtempSync(join(GENERATED, "onboarding-"));
  try {
    cpSync(at("../../examples"), copy, { recursive: true });
    const before = everyCommand(copy);
    assert.deepEqual(before.stdout.split("\n").filter((line) => line.includes(" error: ")).map((line) => line.split(" ")[3]), [
      `${RULE}:generated-files-present`,
      `${RULE}:generated-files-present`,
      `${RULE}:generated-files-present`,
    ]);
    assert.equal(generateAll(copy, copy).status, 0);
    const after = everyCommand(copy);
    assert.deepEqual([after.status, after.stdout], [0, ""]);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

test("a number in a doc string that is not a plain decimal is refused at its step, even when its float equals the output", () => {
  const copy = mkdtempSync(join(GENERATED, "exponent-"));
  try {
    cpSync(out, copy, { recursive: true });
    const double = join(copy, "grading.features", "double.feature");
    writeFileSync(double, readFileSync(double, "utf8").replace("      4\n", "      4.0000000000000001e0\n"));
    const result = everyCommand(copy);
    assert.equal(result.status, 1);
    reports(result.stdout, lineOf(double, 'Then the output is "result":'), "plain-number");
    assert.match(result.stdout, /^ {2}fix: Write the number as digits with an optional minus and fraction$/mu);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

test("an implementation that uses only the pure subset gives no pure-implementation problem", () => {
  assert.doesNotMatch(tested.stdout, /pure-implementation/u, tested.stdout);
  assert.doesNotMatch(checked.stdout, /pure-implementation/u, checked.stdout);
});

test("an implementation that hides a value from one call for the next breaks same-output at that operation", () => {
  const kept = mkdtempSync(join(GENERATED, "kept-"));
  try {
    cpSync(at("fixtures/scenarios"), kept, { recursive: true });
    const core = join(kept, "grading.implementation.ts");
    const text = readFileSync(core, "utf8");
    const plain = '  double: ({ n }) => n.multiply(of("2")),';
    assert.ok(text.includes(plain));
    const hidden = [
      '  double: ({ n }) => {',
      '    calls().set("calls", (calls().get("calls") ?? 0) + 1);',
      '    return n.multiply(of(calls().get("calls") === 1 ? "2" : "3"));',
      "  },",
    ].join("\n");
    writeFileSync(core, text.replace(plain, hidden).replace("export const implementation", "const seen = new Map<string, number>();\nconst calls = (): Map<string, number> => seen;\n\nexport const implementation"));
    const built = generateAll(kept, kept);
    assert.equal(built.status, 0, built.stdout);
    const result = everyCommand(kept);
    assert.doesNotMatch(result.stdout, /pure-implementation/u, result.stdout);
    const reported = result.stdout.split("\n").filter((line) => line.includes("same-output"));
    assert.ok(reported.length > 0, result.stdout);
    for (const line of reported) assert.match(line, /(?:double\.feature:\d+|#\/operations\/double) error: breaks /u);
  } finally {
    rmSync(kept, { recursive: true, force: true });
  }
});

test("an implementation that is not pure is refused by test at each line that breaks the subset, with the fix", () => {
  const impure = mkdtempSync(join(GENERATED, "impure-"));
  try {
    cpSync(at("fixtures/scenarios"), impure, { recursive: true });
    const core = join(impure, "grading.implementation.ts");
    appendFileSync(core, 'export const clock = (): number => Date.now();\nexport const pick = (value: Record<string, number>, key: string): number | undefined => value[key];\n');
    const built = generateAll(impure, impure);
    assert.equal(built.status, 0, built.stdout);
    const result = everyCommand(impure);
    assert.equal(result.status, 1);
    const lines = readFileSync(core, "utf8").split("\n").length - 1;
    const clock = ["Must not read the clock, because the same input must always give the same output", "Add the time to the input of the operation in the contract, and read it from the input"];
    const key = ["Must not read a computed text key", "Read a key with valueOf(record, key) from the runtime, and an item with list[index]"];
    for (const [line, found, [message, fix]] of [[lines - 1, "Date.now", clock], [lines, "value[key]", key]] as const) {
      const told = `${core}:${String(line)} error: breaks ${RULE}:pure-implementation\n  ${message!}\n  fix: ${fix!}\n  cause: ${found}\n`;
      assert.ok(result.stdout.includes(told), `${told}\n${result.stdout}`);
    }
    assert.equal(result.stdout.split("\n").filter((line) => line.endsWith(`${RULE}:pure-implementation`)).length, 2);
    assert.doesNotMatch(checkScenarios(impure).stdout, /pure-implementation/u);
  } finally {
    rmSync(impure, { recursive: true, force: true });
  }
});
