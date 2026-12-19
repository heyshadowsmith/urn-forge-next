import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const STUBS = fileURLToPath(new URL("../../fixtures/stubs", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const core = (helpers: string, double: string): string => `import type { TallyImplementation } from "./tally.gen.ts";
${helpers}
export const implementation: TallyImplementation = {
  double: ${double},
  sign: {
    negative: (input) => input.n.negate() as never,
    positive: (input) => input.n as never,
  },
};
`;

const scenario = (operation: string, input: string, output: string, expected: string): string => `
  Scenario: ${operation} of ${input}
    When I run "urn:acme:tally:operation:${operation}" with:
      """
      n: ${input}
      """
    Then the output is "${output}":
      """
      ${expected}
      """
`;

const features = (double: string): Record<string, string> => ({
  "double.feature": `Feature: double\n${double}`,
  "flip.feature": `Feature: flip\n${scenario("flip", "3", "result", "-3")}`,
  "sign.feature": `Feature: sign\n${scenario("sign", "-3", "negative", "3")}${scenario("sign", "5", "positive", "5")}`,
});

const withTally = (helpers: string, double: string, doubleScenario: string, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "mutation-"));
  try {
    cpSync(STUBS, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const contract = join(folder, "tally.contract.yaml");
    const text = readFileSync(contract, "utf8");
    writeFileSync(contract, text.slice(0, text.indexOf("  unreachable:\n")) + text.slice(text.indexOf("  ping:\n")));
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout);
    const featureFolder = join(folder, "tally.features");
    rmSync(featureFolder, { recursive: true });
    mkdirSync(featureFolder);
    for (const [file, text] of Object.entries(features(doubleScenario))) writeFileSync(join(featureFolder, file), text);
    writeFileSync(join(folder, "tally.implementation.ts"), core(helpers, double));
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const lineOf = (folder: string, text: string): string => {
  const path = join(folder, "tally.implementation.ts");
  return `${path}:${String(readFileSync(path, "utf8").split("\n").findIndex((line) => line.includes(text)) + 1)}`;
};

test("an implementation whose scenarios catch each change to it passes the mutation gate", () => {
  withTally("", "(input) => input.n.add(input.n) as never", scenario("double", "2", "result", "4"), (folder) => {
    const result = run("test", folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("a change to an implementation that no scenario catches is a surviving mutant, with the change", () => {
  withTally("", "(input) => input.n.add(input.n) as never", scenario("double", "0", "result", "0"), (folder) => {
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.split("\n"), [
      `${lineOf(folder, "double:")} error ${RULE}surviving-mutant: Must make a scenario fail when this line of the implementation changes`,
      "  fix: Add a scenario that the changed line gives a wrong answer to",
      "  change: `input.n.add(input.n)` to `input.n`",
      "",
    ]);
  });
});

test("a change to a helper outside the operations must be caught by a scenario of an operation", () => {
  const helper = "const twice = (n: Decimal): Decimal => n.add(n);\n";
  const imports = 'import type { Decimal } from "./runtime.ts";\n';
  withTally(imports + helper, "(input) => twice(input.n) as never", scenario("double", "0", "result", "0"), (folder) => {
    const result = run("test", folder);
    assert.match(result.stdout, new RegExp(`^${lineOf(folder, "const twice").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error ${RULE}surviving-mutant: `, "u"), result.stdout);
  });
  withTally(imports + helper, "(input) => twice(input.n) as never", scenario("double", "2", "result", "4"), (folder) => {
    assert.equal(run("test", folder).stdout, "");
  });
});

test("the mutation gate writes no file in the folder of the implementation", () => {
  withTally("", "(input) => input.n.add(input.n) as never", scenario("double", "0", "result", "0"), (folder) => {
    const before = readdirSync(folder, { recursive: true }).sort();
    run("test", folder);
    assert.deepEqual(readdirSync(folder, { recursive: true }).sort(), before);
  });
});

test("a change to an implementation that makes it run forever counts as caught once it runs past the time limit", () => {
  const helper = `import { Decimal } from "./runtime.ts";
const twice = (n: Decimal): Decimal => {
  let sum = Decimal.of("0");
  for (let index = 0; index < 2; index += 1) sum = sum.add(n);
  return sum;
};
`;
  withTally(helper, "(input) => twice(input.n) as never", scenario("double", "2", "result", "4"), (folder) => {
    const result = spawnSync(process.execPath, [cli, "test", folder], { encoding: "utf8", timeout: 120_000 });
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("a check scenario of a definition kills a change to the check of its rule in the implementation", () => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "gated-"));
  try {
    cpSync(fileURLToPath(new URL("../../fixtures/gated", import.meta.url)), folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout);
    const result = run("test", folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("the time limit of a mutant is three times the unchanged run, and at least 2 seconds", async () => {
  const { mutantLimit } = await import("./run.ts");
  assert.deepEqual([mutantLimit(0), mutantLimit(500), mutantLimit(698), mutantLimit(2000)], [2000, 2000, 2094, 6000]);
});

test("the pool replaces a mutant worker once its heap passes 512 MB", async () => {
  const { workerSpent } = await import("./run.ts");
  const mb = 1024 * 1024;
  assert.deepEqual([workerSpent(0), workerSpent(512 * mb), workerSpent(512 * mb + 1), workerSpent(900 * mb)], [false, false, true, true]);
});
