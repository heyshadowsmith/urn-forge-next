import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkScenarios, everyCommand, generateAll } from "../shell/tally.ts";

const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const GENERATED = at("generated");
const RULE = "urn:urn-smith:scenario-checking:rule:";
const errorPlaces = (output: string): string[] => output.split("\n").filter((line) => line.includes(" error: ")).map((line) => line.split(" ").slice(0, 4).join(" "));

const withFixture = (fixture: string, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "rules-"));
  try {
    cpSync(at(`fixtures/${fixture}`), folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const build = (folder: string): void => {
  const built = generateAll(folder, folder);
  assert.equal(built.status, 0, built.stdout + built.stderr);
};

const problems = (command: typeof everyCommand, folder: string): string[] => errorPlaces(command(folder).stdout);

const scenario = (...steps: string[]): string => `\n  Scenario: A case of the test\n${steps.join("\n")}\n`;
const doc = (text: string): string => `      """\n      ${text}\n      """`;

test("a rule that no scenario breaks is refused at the rule, by check and by test", () => {
  withFixture("gated", (folder) => {
    build(folder);
    const uncovered = `${join(folder, "parity.contract.yaml")}#/rules/even error: breaks ${RULE}covered-rule`;
    assert.deepEqual(problems(checkScenarios, folder), []);
    rmSync(join(folder, "parity.features", "even-number.feature"));
    assert.deepEqual(problems(checkScenarios, folder), [uncovered]);
    assert.deepEqual(problems(everyCommand, folder), [uncovered]);
  });
});

test("a scenario in which the check of the rule gives false covers the rule", () => {
  withFixture("gated", (folder) => {
    build(folder);
    writeFileSync(
      join(folder, "parity.features", "even-number.feature"),
      `Feature: even-number\n${scenario('    When I run "urn:acme:parity:operation:even-check" with:', doc("value: 3"), '    Then the output is "result":', doc("false"))}`,
    );
    assert.deepEqual(problems(everyCommand, folder), []);
  });
});

const problemAt = (output: string, place: string): string[] => {
  const lines = output.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`${place} `));
  const rest = lines.slice(at + 1);
  return at < 0 ? [] : [lines[at]!.split(RULE)[1] ?? "", ...rest.slice(0, rest.findIndex((line) => !line.startsWith("  ")))];
};

const BACKWARDS = ['      start: 3', '      end: 1', '      """', '    Then the input is refused by "urn:acme:spans:rule:ordered"'].join("\n");

const lengthProblem = (then: string, step: string): string[] => {
  let found: string[] = [];
  withFixture("refusals", (folder) => {
    build(folder);
    const path = join(folder, "spans.features", "length.feature");
    const text = readFileSync(path, "utf8");
    assert.equal(text.split(BACKWARDS).length, 2);
    const changed = text.replace(BACKWARDS, BACKWARDS.replace(/ {4}Then .+$/u, then));
    writeFileSync(path, changed);
    const lines = changed.split("\n");
    const start = lines.findIndex((line) => line.includes("A start after the end"));
    const line = lines.findIndex((candidate, index) => index > start && candidate.trimStart().startsWith(step));
    found = problemAt(everyCommand(folder).stdout, `${path}:${String(line + 1)}`);
  });
  return found;
};

test("an input that the rule of an operation refuses fails a scenario that names another rule", () => {
  const [rule, , fix, cause] = lengthProblem('    Then the input is refused by "urn:urn-smith:core:rule:at-least-bound"', "Then");
  assert.deepEqual([rule, fix, cause], [
    "step-value-fits-type",
    "  fix: Write urn:acme:spans:rule:ordered in place of urn:urn-smith:core:rule:at-least-bound, or change the value of the When step",
    "  cause: urn:acme:spans:rule:ordered refuses it, and not urn:urn-smith:core:rule:at-least-bound",
  ]);
});

test("an input that the rule of an operation refuses is a problem of the When step, not of the implementation", () => {
  const found = lengthProblem(`    Then the output is "result":\n${doc("2")}`, "When");
  assert.deepEqual([found[0], found.at(-1)], ["step-value-fits-type", "  cause: Must not start after its end"]);
});

test("the stub of a rule has a value of its definition that the rule refuses", () => {
  withFixture("stubs", (folder) => {
    build(folder);
    assert.equal(
      readFileSync(join(folder, "tally.features", "small-check.feature"), "utf8"),
      [
        "Feature: small-check",
        "  The count is 99 or less",
        "  Gives the fixture a rule of its own, whose stub has no hole",
        "",
        "  Scenario: small refuses a value",
        '    When I check a "urn:acme:tally:definition:count" with:',
        '      """',
        "      100",
        '      """',
        '    Then the value is refused by "urn:acme:tally:rule:small"',
        "",
      ].join("\n"),
    );
  });
});

test("the stub of a rule on an operation has an input that the rule refuses, and generate scenario-stubs writes no stub for a rule that has its scenario", () => {
  withFixture("refusals", (folder) => {
    const features = join(folder, "spans.features");
    rmSync(join(features, "ordered-check.feature"));
    build(folder);
    assert.throws(() => readFileSync(join(features, "ordered-check.feature")), { code: "ENOENT" });
    rmSync(join(features, "length.feature"));
    build(folder);
    const stub = readFileSync(join(features, "ordered-check.feature"), "utf8");
    assert.match(stub, /When I run "urn:acme:spans:operation:length" with:\n {6}"""\n {6}\S/u);
    assert.match(stub, /Then the input is refused by "urn:acme:spans:rule:ordered"\n$/u);
    assert.deepEqual(problems(checkScenarios, folder).filter((line) => line.includes("ordered")), []);
  });
});

test("the stub of a rule whose check is not written yet leaves the value as a hole", () => {
  withFixture("gated", (folder) => {
    rmSync(join(folder, "parity.features"), { recursive: true });
    rmSync(join(folder, "parity.implementation.ts"));
    build(folder);
    const stub = join(folder, "parity.features", "even-check.feature");
    assert.match(readFileSync(stub, "utf8"), /When I check a "urn:acme:parity:definition:even-number" with:\n {6}"""\n {6}"""\n {4}Then the value is refused by "urn:acme:parity:rule:even"\n$/u);
    assert.deepEqual(problems(checkScenarios, folder), [`${stub}:7 error: breaks ${RULE}filled-input`]);
  });
});

test("a check of a rule that is not written yet is named by test, and not taken for a value that breaks the rule", () => {
  withFixture("gated", (folder) => {
    const implementation = join(folder, "parity.implementation.ts");
    rmSync(implementation);
    build(folder);
    assert.deepEqual(problems(checkScenarios, folder), []);
    assert.deepEqual(problems(everyCommand, folder), [`${implementation} error: breaks ${RULE}implementation-present`]);
  });
});

const HALVES = `contract:
  namespace: acme
  domain: halves
  version: 1.0.0
  description: Halves of even numbers
  intent: Gives the test an operation whose input has a rule of another contract
uses:
  urn:urn-smith:core: 0.1.0
  urn:acme:parity: 1.0.0
definitions:
  half-input:
    description: An even number to halve
    intent: Types the input of half
    type: object
    type-parameters: none
    properties:
      n: urn:acme:parity:definition:even-number
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - n
rules: none
operations:
  half:
    description: Half of an even number
    intent: Gives the test an operation of the implementation
    type-parameters: none
    input: urn:acme:halves:definition:half-input
    outputs:
      - result:
          value: decimal
          rules: none
          when: always
    rules: none
`;

const writeHalves = (folder: string): void => {
  writeFileSync(join(folder, "halves.contract.yaml"), HALVES);
  mkdirSync(join(folder, "halves.features"));
  writeFileSync(join(folder, "halves.features", "half.feature"), `Feature: half\n${scenario('    When I run "urn:acme:halves:operation:half" with:', doc("n: 4"), '    Then the output is "result":', doc("2"))}`);
  writeFileSync(
    join(folder, "halves.implementation.ts"),
    'import type { HalvesImplementation } from "./halves.generated.ts";\nimport { Decimal } from "./runtime.ts";\n\nexport const implementation: HalvesImplementation = {\n  half: (input) => input.n.multiply(Decimal.of("0.5")),\n};\n',
  );
};

test("test scenarios names the implementation of the used contract whose check is not written yet, once, and check scenarios names nothing", () => {
  withFixture("gated", (folder) => {
    const implementation = join(folder, "parity.implementation.ts");
    rmSync(implementation);
    writeHalves(folder);
    build(folder);
    assert.deepEqual(problems(checkScenarios, folder), []);
    assert.deepEqual(problems(everyCommand, folder), [`${implementation} error: breaks ${RULE}implementation-present`]);
    cpSync(at("fixtures/gated/parity.implementation.ts"), implementation);
    assert.deepEqual(problems(everyCommand, folder), []);
  });
});

const warnOnly = (contract: string): void => {
  const text = readFileSync(contract, "utf8");
  const warned = text.replace("severity: error", "severity: warning");
  assert.notEqual(warned, text);
  writeFileSync(contract, warned);
};

test("the stub of a rule that only warns runs its check with its input as a hole, because no parse refuses such a value", () => {
  withFixture("stubs", (folder) => {
    warnOnly(join(folder, "tally.contract.yaml"));
    build(folder);
    const stub = readFileSync(join(folder, "tally.features", "small-check.feature"), "utf8");
    assert.match(stub, /When I run "urn:acme:tally:operation:small-check" with:\n {6}"""\n {6}"""\n {4}Then the output is "result":\n {6}"""\n {6}false\n/u);
    assert.deepEqual(problems(checkScenarios, folder).filter((line) => line.includes("small")), [`${join(folder, "tally.features", "small-check.feature")}:6 error: breaks ${RULE}filled-input`]);
  });
});

test("test scenarios names a check of a used contract that is not written yet when its rule only warns", () => {
  withFixture("gated", (folder) => {
    warnOnly(join(folder, "parity.contract.yaml"));
    const implementation = join(folder, "parity.implementation.ts");
    rmSync(implementation);
    writeHalves(folder);
    build(folder);
    rmSync(join(folder, "parity.features"), { recursive: true });
    assert.deepEqual(problems(everyCommand, folder), [`${join(folder, "parity.features")} error: breaks ${RULE}scenarios-present`, `${implementation} error: breaks ${RULE}implementation-present`]);
  });
});
