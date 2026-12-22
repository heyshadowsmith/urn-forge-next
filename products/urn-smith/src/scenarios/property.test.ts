import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const STUBS = fileURLToPath(new URL("../../fixtures/stubs", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const core = (double: string): string => `import type { TallyImplementation } from "./tally.generated.ts";
import { Decimal } from "./runtime.ts";

export const implementation: TallyImplementation = {
  double: ${double},
  sign: {
    negative: (input) => input.n.negate() as never,
    positive: (input) => input.n as never,
  },
  unreachable: {
    never: (input) => input.n as never,
  },
};
`;

const DOUBLE_TWO = `
  Scenario: double gives 4 for 2
    When I run "urn:acme:tally:operation:double" with:
      """
      n: 2
      """
    Then the output is "result":
      """
      4
      """
`;

const filled = (folder: string): void => {
  const features = join(folder, "tally.features");
  const answers: Record<string, string[]> = { "double.feature": ["0"], "flip.feature": ["0"], "sign.feature": ["1", "1"] };
  for (const [file, values] of Object.entries(answers)) {
    let index = 0;
    const path = join(features, file);
    writeFileSync(path, readFileSync(path, "utf8").replace(/( {4}Then the output is "[a-z]+":\n {6}""")\n( {6}""")/gu, (_match, head: string, tail: string) => `${head}\n      ${values[index++] ?? ""}\n${tail}`));
  }
  appendFileSync(join(features, "double.feature"), DOUBLE_TWO);
  rmSync(join(features, "unreachable.feature"));
  rmSync(join(features, "is-past-itself.feature"));
  const contract = join(folder, "tally.contract.yaml");
  const text = readFileSync(contract, "utf8");
  writeFileSync(contract, text.slice(0, text.indexOf("  unreachable:\n")) + text.slice(text.indexOf("  ping:\n")));
  const built = run("build", "--out", folder, folder);
  assert.equal(built.status, 0, built.stdout);
};

const withTally = (double: string, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "property-"));
  try {
    cpSync(STUBS, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout);
    filled(folder);
    writeFileSync(join(folder, "tally.implementation.ts"), core(double));
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("an implementation that passes its scenarios and keeps its output rules for each generated input passes the property run", () => {
  withTally("(input) => input.n.add(input.n) as never", (folder) => {
    const result = run("test", folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("the property run finds an input past the edges of the input type, and gives the same input on each run", () => {
  withTally('(input) => (input.n.compare(Decimal.of("50")) > 0 ? Decimal.of("0.5") : input.n.add(input.n)) as never', (folder) => {
    const first = run("test", folder);
    assert.equal(first.status, 1);
    const lines = first.stdout.split("\n");
    assert.equal(lines[0], `${join(folder, "tally.contract.yaml")}#/operations/double error: breaks ${RULE}generated-inputs-pass`);
    assert.equal(lines[1], "  Must give an output that passes its rules, and not throw, for each generated input");
    assert.equal(lines[2], "  fix: Add a scenario for the input below, then fix the implementation");
    const input = parse((lines[3] ?? "").replace(/^ {2}input: /u, "")) as { n: number };
    assert.ok(input.n > 50 && input.n <= 99, lines[3]);
    assert.equal(lines.length, 5, first.stdout);
    assert.equal(run("test", folder).stdout, first.stdout);
  });
});

test("an implementation that throws for a generated input fails the property run", () => {
  withTally('(input) => { if (input.n.compare(Decimal.of("0")) === 0 || input.n.compare(Decimal.of("2")) === 0) return input.n.add(input.n) as never; throw new Error("broken"); }', (folder) => {
    const result = run("test", folder);
    assert.match(result.stdout, new RegExp(`#/operations/double error: breaks ${RULE}generated-inputs-pass\\n {2}.+\\n {2}fix: .+\\n {2}input: \\{ n: 1 \\}\\n$`, "u"), result.stdout);
  });
});
