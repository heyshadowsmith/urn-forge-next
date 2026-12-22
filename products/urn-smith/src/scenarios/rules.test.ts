import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const GENERATED = at("generated");
const RULE = "urn:urn-smith:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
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
  const built = run("build", "--out", folder, folder);
  assert.equal(built.status, 0, built.stdout + built.stderr);
};

const problems = (command: string, folder: string): string[] => errorPlaces(run(command, folder).stdout);

const scenario = (...steps: string[]): string => `\n  Scenario: A case of the test\n${steps.join("\n")}\n`;
const doc = (text: string): string => `      """\n      ${text}\n      """`;

test("a check of a rule that is not written yet is named by test, and not taken for a value that breaks the rule", () => {
  withFixture("gated", (folder) => {
    const implementation = join(folder, "parity.implementation.ts");
    rmSync(implementation);
    build(folder);
    assert.deepEqual(problems("check", folder), []);
    assert.deepEqual(problems("test", folder), [`${implementation} error: breaks ${RULE}implementation-present`]);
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
    body: none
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

test("test names the implementation of the used contract whose check is not written yet, once, and check names nothing", () => {
  withFixture("gated", (folder) => {
    const implementation = join(folder, "parity.implementation.ts");
    rmSync(implementation);
    writeHalves(folder);
    build(folder);
    assert.deepEqual(problems("check", folder), []);
    assert.deepEqual(problems("test", folder), [`${implementation} error: breaks ${RULE}implementation-present`]);
    cpSync(at("fixtures/gated/parity.implementation.ts"), implementation);
    assert.deepEqual(problems("test", folder), []);
  });
});

const warnOnly = (contract: string): void => {
  const text = readFileSync(contract, "utf8");
  const warned = text.replace("severity: error", "severity: warning");
  assert.notEqual(warned, text);
  writeFileSync(contract, warned);
};

test("test names a check of a used contract that is not written yet when its rule only warns", () => {
  withFixture("gated", (folder) => {
    warnOnly(join(folder, "parity.contract.yaml"));
    const implementation = join(folder, "parity.implementation.ts");
    rmSync(implementation);
    writeHalves(folder);
    build(folder);
    rmSync(join(folder, "parity.features"), { recursive: true });
    assert.deepEqual(problems("test", folder), [`${implementation} error: breaks ${RULE}implementation-present`]);
  });
});
