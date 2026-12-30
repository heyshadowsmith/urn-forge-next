import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const cli = fileURLToPath(new URL("cli.ts", import.meta.url));
export const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
export const STUBS = fileURLToPath(new URL("../../fixtures/stubs", import.meta.url));
export const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const EVERY = fileURLToPath(new URL("every-command.ts", import.meta.url));
const ALSO = "  also: ";

export const atEachPlace = (stdout: string): string => {
  const blocks: string[][] = [];
  for (const line of stdout.split("\n")) {
    const block = blocks.at(-1);
    if (block !== undefined && line.startsWith("  ")) block.push(line);
    else blocks.push([line]);
  }
  return blocks
    .flatMap(([first = "", ...rest]) => {
      const told = rest.filter((line) => !line.startsWith(ALSO));
      const places = rest.filter((line) => line.startsWith(ALSO)).map((line) => line.slice(ALSO.length));
      return [[first, ...told], ...places.map((place) => [first.replace(/^.*(?= (?:error|warning): breaks )/u, () => place), ...told])];
    })
    .flat()
    .join("\n");
};

const runGroup = (group: string, base: string, words: string[]) => {
  const result = spawnSync(process.execPath, [EVERY, group, base, ...words], { encoding: "utf8", timeout: 1_800_000 });
  return { ...result, stdout: atEachPlace(result.stdout) };
};

export const generateAll = (out: string, ...paths: string[]) => runGroup("generate", "HEAD", ["--out", out, ...paths]);
export const withoutKept = (output: string): string => output.replace(/^kept .*\n/gmu, "");
export const checkScenarios = (...paths: string[]) => runGroup("scenarios", "HEAD", paths);
export const everyCommand = (...paths: string[]) => runGroup("every", "HEAD", paths);
export const everyCommandSince = (base: string, ...paths: string[]) => runGroup("every", base, paths);

export const IS_NEGATIVE = '  isNegative: (input) => input.n.toString().startsWith("-"),\n';

export const tallyImplementation = (helpers: string, double: string, isNegative = IS_NEGATIVE): string => `import type { TallyImplementation } from "./tally.generated.ts";
${helpers}
export const implementation: TallyImplementation = {
  double: ${double},
  sign: {
    negative: (input) => input.n.negate(),
    positive: (input) => input.n,
  },
  isZero: (input) => input.n.toString() === "0",
${isNegative}  smallCheck: (input) => input.value.toString().length < 3,
};
`;

export const scenario = (operation: string, input: string, output: string, expected?: string): string => `
  Scenario: ${operation} of ${input}
    When I run "urn:acme:tally:operation:${operation}" with:
      """
      ${operation === "small-check" ? "value" : "n"}: ${input}
      """
    Then the output is "${output}"${expected === undefined ? "" : `:\n      """\n      ${expected}\n      """`}
`;

const REFUSED = `
  Scenario: A count over 99
    When I check a "urn:acme:tally:definition:count" with:
      """
      100
      """
    Then the value is refused by "urn:acme:tally:rule:small"
`;

const features = (double: string): Record<string, string> => ({
  "double.feature": `Feature: double\n${double}`,
  "is-negative.feature": `Feature: is-negative\n${scenario("is-negative", "-3", "result", "true")}${scenario("is-negative", "0", "result", "false")}`,
  "is-zero.feature": `Feature: is-zero\n${scenario("is-zero", "0", "result", "true")}${scenario("is-zero", "5", "result", "false")}`,
  "small-check.feature": `Feature: small-check\n${scenario("small-check", "99", "result", "true")}${REFUSED}`,
  "ping.feature": `Feature: ping\n${scenario("ping", "3", "ok")}`,
  "sign.feature": `Feature: sign\n${scenario("sign", "-3", "negative", "3")}${scenario("sign", "0", "zero")}${scenario("sign", "5", "positive", "5")}`,
});

export const cutUnreachable = (folder: string): void => {
  const contract = join(folder, "tally.contract.yaml");
  const text = readFileSync(contract, "utf8");
  writeFileSync(contract, text.slice(0, text.indexOf("  unreachable:\n")) + text.slice(text.indexOf("  ping:\n")));
};

export const withFilledTally = (implementation: string, doubleScenario: string, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "tally-"));
  try {
    cpSync(STUBS, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    cutUnreachable(folder);
    writeFileSync(join(folder, "tally.implementation.ts"), implementation);
    mkdirSync(join(folder, "tally.features"));
    for (const [file, text] of Object.entries(features(doubleScenario))) writeFileSync(join(folder, "tally.features", file), text);
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};
