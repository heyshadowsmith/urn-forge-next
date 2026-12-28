import assert from "node:assert/strict";
import { test } from "node:test";
import type { DomainFacts } from "./facts.ts";
import { readFeature } from "./read.ts";

const RULE = "urn:urn-smith:scenario-checking:rule:";
const DOUBLE = "urn:acme:grading:operation:double";
const HALT = "urn:acme:grading:operation:halt";
const COUNT = "urn:acme:grading:definition:count";
const MINIMUM = "urn:urn-smith:core:rule:at-least-bound";
const SCALE = "urn:urn-smith:core:rule:at-most-fraction-digits";
const PARTS: DomainFacts = {
  contract: "grading.contract.yaml",
  operations: [
    { urn: DOUBLE, input: ["n: <count>"], outputs: [{ name: "result", valued: true }] },
    { urn: HALT, input: ["n: <count>"], outputs: [{ name: "stopped", valued: false }, { name: "went", valued: true }] },
  ],
  used: [],
  definitions: [COUNT],
  rules: [],
  refusals: [MINIMUM, SCALE],
  conditions: [],
  checks: [],
};

const lines = (...text: string[]): string => `${text.join("\n")}\n`;
const doc = (indent: string, ...body: string[]): string[] => [`${indent}"""`, ...body.map((line) => `${indent}${line}`), `${indent}"""`];
const run = (input: string[] = doc("      ", "n: 2")): string[] => [`    When I run "${DOUBLE}" with:`, ...input];
const output = (expected: string[] = doc("      ", "4")): string[] => ['    Then the output is "result":', ...expected];
const feature = (...steps: string[]): string => lines("Feature: double", "  Two times n.", "", "  Scenario: Two times 2 is 4", ...steps);
const found = (text: string): string[] => readFeature(text, PARTS).problems.map(({ line, rule }) => `${String(line)} ${rule.replace(RULE, "")}`);

test("a feature of each step but the failed run reads into its feature value, with the line of each step", () => {
  const text = lines(
    "Feature: double",
    "  Two times n.",
    "",
    "  Scenario: Two times 2 is 4",
    ...run(),
    ...output(),
    "",
    "  Scenario: A count below zero is refused",
    ...run(doc("      ", "n: -1")),
    `    Then the input is refused by "${MINIMUM}"`,
    "",
    "  Scenario: A count with a fraction is refused",
    `    When I check a "${COUNT}" with:`,
    ...doc("      ", "1.5"),
    `    Then the value is refused by "${SCALE}"`,
  );
  const { feature: read, problems } = readFeature(text, PARTS);
  assert.deepEqual(problems, []);
  assert.deepEqual(JSON.parse(JSON.stringify(read)), {
    name: "double",
    scenarios: [
      { title: "Two times 2 is 4", line: "4", when: { kind: "run", line: "5", operation: DOUBLE, input: "n: 2" }, then: { kind: "output", line: "9", output: "result", expected: "4" } },
      { title: "A count below zero is refused", line: "14", when: { kind: "run", line: "15", operation: DOUBLE, input: "n: -1" }, then: { kind: "input-refused", line: "19", rule: MINIMUM } },
      { title: "A count with a fraction is refused", line: "21", when: { kind: "check", line: "22", definition: COUNT, value: "1.5" }, then: { kind: "value-refused", line: "26", rule: SCALE } },
    ],
  });
});

test("a doc string keeps the lines and the indents inside it", () => {
  const { feature: read } = readFeature(feature(...run(doc("      ", "left: 2", "right:", "  - 3")), ...output()), PARTS);
  assert.equal(read?.scenarios[0]?.when.kind === "run" ? read.scenarios[0].when.input : undefined, "left: 2\nright:\n  - 3");
});

test("a step that is not one of the seven is refused at its line, and its scenario is not read", () => {
  assert.deepEqual(found(feature("    When I triple 2", ...output())), ["5 known-step"]);
  assert.deepEqual(found(feature(...run(), "    And the output is 4")), ["9 known-step"]);
});

test("a step that names no part of the kind that it needs is refused at its line", () => {
  assert.deepEqual(found(feature('    When I run "urn:acme:grading:operation:halve" with:', ...doc("      ", "n: 2"), ...output())), ["5 known-step"]);
  assert.deepEqual(found(feature(`    When I run "${COUNT}" with:`, ...doc("      ", "n: 2"), ...output())), ["5 known-step"]);
  assert.deepEqual(found(feature(...run(), `    Then the input is refused by "${DOUBLE}"`)), ["9 known-step"]);
});

test("a step with no doc string where it needs one breaks scenario-shape at that step", () => {
  assert.deepEqual(found(feature(...run(), '    Then the output is "result":')), ["9 scenario-shape"]);
  assert.deepEqual(found(feature(`    When I run "${DOUBLE}" with:`, ...output())), ["5 scenario-shape"]);
});

test("a Then step that does not fit its When step breaks scenario-shape at the Then step", () => {
  assert.deepEqual(found(feature(...run(), `    Then the value is refused by "${SCALE}"`)), ["9 scenario-shape"]);
  assert.deepEqual(found(feature(`    When I check a "${COUNT}" with:`, ...doc("      ", "1.5"), ...output())), ["9 scenario-shape"]);
});

test("a scenario without one When step and then one Then step breaks scenario-shape", () => {
  assert.deepEqual(found(feature(...run())), ["4 scenario-shape"]);
  assert.deepEqual(found(feature(...output())), ["5 scenario-shape"]);
  assert.deepEqual(found(feature(...run(), ...run(), ...output())), ["9 scenario-shape"]);
  assert.deepEqual(found(feature(...run(), ...output(), ...output())), ["13 scenario-shape"]);
});

test("an empty doc string is a hole: filled-input at the When step, filled-scenario at the Then step", () => {
  assert.deepEqual(found(feature(...run(['      """', '      """']), ...output())), ["5 filled-input"]);
  assert.deepEqual(found(feature(...run(), ...output(['      """', '      """']))), ["9 filled-scenario"]);
});

test("a file without a Feature line, or a Feature without a scenario, is refused at its first line", () => {
  assert.deepEqual(found(lines("  Scenario: Two times 2 is 4", ...run(), ...output())), ["1 known-step"]);
  assert.deepEqual(found(lines("Feature: double", "  Two times n.")), ["1 scenario-shape"]);
});

test("a file with no text is refused at its first line, with a whole file as the example", () => {
  assert.deepEqual([found(""), found("\n  \n")], [["1 scenario-shape"], ["1 scenario-shape"]]);
  const [problem] = readFeature("", PARTS).problems;
  assert.deepEqual([problem?.message, problem?.fix], ["Must have a Feature line and a scenario", "Write a Feature line with the name of the operation, then a scenario, in the form of the example"]);
  assert.match(problem?.example ?? "", /^Feature: <operation name>\n\n {2}Scenario: /u);
});

test("a doc string that never closes is refused at its first line", () => {
  assert.deepEqual(found(feature(...run(['      """', "      n: 2"]))), ["6 scenario-shape"]);
});

test("a line that is no step gives the steps that are allowed", () => {
  const [problem] = readFeature(feature("    When I triple 2", ...output()), PARTS).problems;
  assert.deepEqual([problem?.line, problem?.rule, problem?.message, problem?.found, problem?.fix], [5, `${RULE}known-step`, "Must be one of the two When steps", "When I triple 2", "Write the line as one of the allowed steps"]);
  assert.equal(problem?.allowed?.split(" | ").length, 2);
  const [other] = readFeature(feature("    Given 2 lines", ...output()), PARTS).problems;
  assert.deepEqual([other?.message, other?.allowed?.split(" | ").length], ["Must be one of the eight steps", 8]);
  const [then] = readFeature(feature("    Then the value is accepted"), PARTS).problems;
  assert.deepEqual([then?.message, then?.allowed?.split(" | ").length], ["Must be one of the six Then steps", 6]);
});

test("a scenario with a hole leaves each other scenario of the file read", () => {
  const text = lines("Feature: double", "", "  Scenario: Two times 2 is 4", ...run(), ...output(['      """', '      """']), "", "  Scenario: Two times 3 is 6", ...run(doc("      ", "n: 3")), ...output(doc("      ", "6")));
  const { feature: read, problems } = readFeature(text, PARTS);
  assert.deepEqual(problems.map(({ line, rule }) => `${String(line)} ${rule.replace(RULE, "")}`), ["8 filled-scenario"]);
  assert.deepEqual(read?.scenarios.map(({ title }) => title), ["Two times 3 is 6"]);
});

const halt = (...then: string[]): string => feature(`    When I run "${HALT}" with:`, ...doc("      ", "n: 2"), ...then);

test("a Then step with no colon and no doc string expects an output with no value", () => {
  const { feature: read, problems } = readFeature(halt('    Then the output is "stopped"'), PARTS);
  assert.deepEqual(problems, []);
  assert.deepEqual(JSON.parse(JSON.stringify(read?.scenarios[0]?.then)), { kind: "no-value-output", line: "9", output: "stopped" });
});

test("a doc string or a colon for an output with no value breaks scenario-shape at the Then step", () => {
  const step = '    Then the output is "stopped"';
  assert.deepEqual(found(halt(`${step}:`, ...doc("      ", "any text at all"))), ["9 scenario-shape"]);
  assert.deepEqual(found(halt(`${step}:`, '      """', '      """')), ["9 scenario-shape"]);
  assert.deepEqual(found(halt(`${step}:`)), ["9 scenario-shape"]);
  assert.deepEqual(found(halt(step, ...doc("      ", "any text at all"))), ["9 scenario-shape"]);
});

test("a Then step with no colon for an output with a value breaks scenario-shape, with or without a doc string", () => {
  const step = '    Then the output is "went"';
  assert.deepEqual(found(halt(step)), ["9 scenario-shape"]);
  assert.deepEqual(found(halt(step, ...doc("      ", "4"))), ["9 scenario-shape"]);
});

test("a problem in the doc string of an output says how to write that output", () => {
  const [problem] = readFeature(halt('    Then the output is "stopped":'), PARTS).problems;
  assert.deepEqual([problem?.message, problem?.fix], [
    "Must have no colon and no value, because the output stopped has no value",
    'Write Then the output is "stopped", and remove the doc string',
  ]);
});

test("a check of a value followed by an output with no value breaks scenario-shape at the Then step", () => {
  assert.deepEqual(found(feature(`    When I check a "${COUNT}" with:`, ...doc("      ", "1.5"), '    Then the output is "stopped"')), ["9 scenario-shape"]);
});

test("an output that the operation does not have is left for the check of the values", () => {
  assert.deepEqual(found(halt('    Then the output is "lost"')), []);
  assert.deepEqual(found(halt('    Then the output is "lost":', ...doc("      ", "4"))), []);
});
