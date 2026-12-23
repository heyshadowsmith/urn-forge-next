import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const STUBS = fileURLToPath(new URL("../../fixtures/stubs", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const core = (helpers: string, double: string): string => `import type { TallyImplementation } from "./tally.generated.ts";
${helpers}
export const implementation: TallyImplementation = {
  double: ${double},
  sign: {
    negative: (input) => input.n.negate() as never,
    positive: (input) => input.n as never,
  },
};
`;

const scenario = (operation: string, input: string, output: string, expected?: string): string => `
  Scenario: ${operation} of ${input}
    When I run "urn:acme:tally:operation:${operation}" with:
      """
      n: ${input}
      """
    Then the output is "${output}"${expected === undefined ? "" : `:\n      """\n      ${expected}\n      """`}
`;

const features = (double: string): Record<string, string> => ({
  "double.feature": `Feature: double\n${double}`,
  "flip.feature": `Feature: flip\n${scenario("flip", "3", "result", "-3")}`,
  "is-negative.feature": `Feature: is-negative\n${scenario("is-negative", "-3", "result", "true")}${scenario("is-negative", "0", "result", "false")}`,
  "is-zero.feature": `Feature: is-zero\n${scenario("is-zero", "0", "result", "true")}${scenario("is-zero", "5", "result", "false")}`,
  "small-check.feature": 'Feature: small-check\n\n  Scenario: A count over 99\n    When I check a "urn:acme:tally:definition:count" with:\n      """\n      100\n      """\n    Then the value is refused by "urn:acme:tally:rule:small"\n',
  "ping.feature": `Feature: ping\n${scenario("ping", "3", "ok")}`,
  "sign.feature": `Feature: sign\n${scenario("sign", "-3", "negative", "3")}${scenario("sign", "0", "zero")}${scenario("sign", "5", "positive", "5")}`,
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
      `${lineOf(folder, "double:")} error: breaks ${RULE}killed-mutant`,
      "  Must make a scenario fail when this line of the implementation changes",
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
    assert.match(result.stdout, new RegExp(`^${lineOf(folder, "const twice").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "u"), result.stdout);
  });
  withTally(imports + helper, "(input) => twice(input.n) as never", scenario("double", "2", "result", "4"), (folder) => {
    assert.equal(run("test", folder).stdout, "");
  });
});

test("a change to a helper is caught when only a scenario of an operation that does not name the helper sees it", () => {
  withTally("", "(input) => input.n.add(input.n) as never", scenario("double", "2", "result", "4"), (folder) => {
    const contract = join(folder, "tally.contract.yaml");
    const text = readFileSync(contract, "utf8");
    writeFileSync(contract, text.replace(/( {2}is-negative:\n(?: {4}.*\n)*? {4}body:)\n(?: {6}.*\n)+/u, "$1 none\n"));
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout);
    const under = 'import { Decimal } from "./runtime.ts";\nconst under = (n: Decimal): boolean => n.compare(Decimal.of("0")) < 0;\n';
    writeFileSync(join(folder, "tally.implementation.ts"), core(under, "(input) => input.n.add(input.n) as never").replace("  sign: {", "  isNegative: (input) => under(input.n),\n  sign: {"));
    writeFileSync(join(folder, "tally.features", "is-negative.feature"), `Feature: is-negative\n${scenario("is-negative", "-3", "result", "true")}${scenario("is-negative", "5", "result", "false")}`);
    const sign = (...inputs: string[]): void => writeFileSync(join(folder, "tally.features", "sign.feature"), `Feature: sign\n${inputs.join("")}`);
    const others = [scenario("sign", "-1", "negative", "1"), scenario("sign", "5", "positive", "5")];
    sign(...others, scenario("sign", "0", "zero"));
    assert.equal(run("test", folder).stdout, "");
    sign(...others);
    assert.match(run("test", folder).stdout, /change: `<` to `<=`/u);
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

const git = (folder: string, ...args: string[]): void => {
  const result = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], { cwd: folder, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
};

const committed = (folder: string): void => {
  git(folder, "init", "-q");
  git(folder, "add", "-A");
  git(folder, "commit", "-q", "-m", "base");
};

const edit = (path: string, from: string, to: string): void => {
  const text = readFileSync(path, "utf8");
  assert.ok(text.includes(from), from);
  writeFileSync(path, text.replace(from, to));
};

const WEAK = "(input) => input.n.add(input.n) as never";
const survivorAt = (folder: string, text: string): RegExp => new RegExp(`^${lineOf(folder, text).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "mu");

test("with a base, an operation whose code, scenarios and contract match the base is not mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("with no base named, the gate compares with HEAD, so only an uncommitted change is mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    assert.equal(run("test", folder).stdout, "");
    edit(join(folder, "tally.implementation.ts"), WEAK, "(value) => value.n.add(value.n) as never");
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose code changed since the base is mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    edit(join(folder, "tally.implementation.ts"), WEAK, "(value) => value.n.add(value.n) as never");
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose scenarios changed since the base is mutated, though its line numbers alone do not count", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    const feature = join(folder, "tally.features", "double.feature");
    edit(feature, "Feature: double\n", "Feature: double\n\n");
    assert.equal(run("test", "--base", "HEAD", folder).stdout, "");
    edit(feature, "Scenario: double of 0", "Scenario: double of nothing");
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose part of the contract changed since the base is mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    edit(join(folder, "tally.contract.yaml"), "description: Two times the count", "description: The count added to itself");
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("a change to a file that the implementation imports mutates each operation", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    writeFileSync(join(folder, "runtime.ts"), `${readFileSync(join(folder, "runtime.ts"), "utf8")}\n`);
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("a changed helper is mutated, and an unchanged operation that calls it is not", () => {
  const imports = 'import type { Decimal } from "./runtime.ts";\n';
  const helper = "const twice = (n: Decimal): Decimal => n.add(n);\n";
  withTally(imports + helper, "(input) => twice(input.n) as never", scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    assert.equal(run("test", "--base", "HEAD", folder).stdout, "");
    edit(join(folder, "tally.implementation.ts"), helper, "const twice = (value: Decimal): Decimal => value.add(value);\n");
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "const twice"));
  });
});

test("an implementation that the base does not have is mutated in full", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    git(folder, "init", "-q");
    git(folder, "add", "tally.contract.yaml");
    git(folder, "commit", "-q", "-m", "base");
    const result = run("test", "--base", "HEAD", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

const HELPER_FILE = 'import type { Decimal } from "./runtime.ts";\n\nexport const twice = (n: Decimal): Decimal => n.add(n);\nexport const same = (n: Decimal): Decimal => n.add(n).add(n.negate());\n';
const survivorIn = (path: string, line: number): RegExp => new RegExp(`^${`${path}:${String(line)}`.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "mu");

test("a change to a file that the implementation imports must be caught by a scenario too", () => {
  withTally('import { twice } from "./rules.ts";', "(input) => twice(input.n) as never", scenario("double", "0", "result", "0"), (folder) => {
    const rules = join(folder, "rules.ts");
    writeFileSync(rules, HELPER_FILE.split("\n").slice(0, 3).join("\n"));
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorIn(rules, 3));
    edit(join(folder, "tally.features", "double.feature"), scenario("double", "0", "result", "0"), scenario("double", "2", "result", "4"));
    assert.equal(run("test", folder).stdout, "");
  });
});

test("a file that an imported file imports is mutated too", () => {
  withTally('import { twice } from "./parts/rules.ts";', "(input) => twice(input.n) as never", scenario("double", "0", "result", "0"), (folder) => {
    mkdirSync(join(folder, "parts"));
    writeFileSync(join(folder, "parts", "rules.ts"), 'import { plus } from "../sums.ts";\nimport type { Decimal } from "../runtime.ts";\n\nexport const twice = (n: Decimal): Decimal => plus(n, n);\n');
    writeFileSync(join(folder, "sums.ts"), 'import type { Decimal } from "./runtime.ts";\n\nexport const plus = (a: Decimal, b: Decimal): Decimal => a.add(b);\n');
    assert.match(run("test", folder).stdout, survivorIn(join(folder, "sums.ts"), 3));
  });
});

test("since a base, an imported file counts as changed whatever its quotes and its folder, and only its changed statements are mutated", () => {
  withTally("import { same, twice } from './parts/rules.ts';", "(input) => same(twice(input.n)) as never", scenario("double", "0", "result", "0"), (folder) => {
    mkdirSync(join(folder, "parts"));
    const rules = join(folder, "parts", "rules.ts");
    writeFileSync(rules, HELPER_FILE.replace("./runtime.ts", "../runtime.ts"));
    committed(folder);
    assert.equal(run("test", folder).stdout, "");
    edit(rules, "twice = (n: Decimal): Decimal => n.add(n)", "twice = (value: Decimal): Decimal => value.add(value)");
    const { stdout } = run("test", folder);
    assert.match(stdout, survivorIn(rules, 3));
    assert.doesNotMatch(stdout, survivorIn(rules, 4));
  });
});

const ZERO = scenario("double", "0", "result", "0");
const TWICE = "(input) => input.n.add(input.n) as never";
const waiver = (fields: Record<string, string>): string => Object.entries({ function: "double", from: '"input.n.add(input.n)"', to: "input.n", occurrence: "1", reason: "Shows the edge", ...fields }).filter(([, value]) => value !== "").map(([key, value], index) => `${index === 0 ? "- " : "  "}${key}: ${value}\n`).join("");
const waiversIn = (folder: string, text: string): string => {
  const path = join(folder, "tally.waivers.yaml");
  writeFileSync(path, text);
  return path;
};
const breaks = (place: string, rule: string): RegExp => new RegExp(`^${place.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}${rule}\\n`, "mu");

test("a waiver lets the one change that it names survive, and test lists it with its reason", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const path = waiversIn(folder, `# reviewed\n${waiver({})}`);
    const result = run("test", folder);
    assert.equal(result.stdout, `${path}:2 waives a change to ${lineOf(folder, "double:")}\n  change: \`input.n.add(input.n)\` to \`input.n\`\n  reason: Shows the edge\n`);
    assert.equal(result.status, 0);
    assert.equal(run("check", folder).stdout, "");
  });
});

test("a waiver of a change that a scenario catches, that is not there or that another waiver names is not needed", () => {
  withTally("", TWICE, scenario("double", "2", "result", "4"), (folder) => {
    committed(folder);
    const path = waiversIn(folder, waiver({}));
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, breaks(`${path}:1`, "needed-waiver"));
  });
  withTally("", TWICE, ZERO, (folder) => {
    const wrong = waiversIn(folder, waiver({ occurrence: "2" }));
    const missed = run("test", folder).stdout;
    assert.match(missed, breaks(`${wrong}:1`, "needed-waiver"));
    assert.match(missed, survivorAt(folder, "double:"));
    const path = waiversIn(folder, waiver({}) + waiver({}));
    const { stdout } = run("test", folder);
    assert.match(stdout, breaks(`${path}:6`, "needed-waiver"));
    assert.doesNotMatch(stdout, /killed-mutant/u);
  });
});

test("since a base, a waiver of a change to an operation that did not change is still used", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const path = waiversIn(folder, waiver({}));
    committed(folder);
    const result = run("test", folder);
    assert.match(result.stdout, new RegExp(`^${path.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}:1 waives a change`, "u"));
    assert.equal(result.status, 0);
  });
});

test("a waiver names a change to an imported file with the path of the file", () => {
  withTally('import { twice } from "./rules.ts";', "(input) => twice(input.n) as never", ZERO, (folder) => {
    writeFileSync(join(folder, "rules.ts"), HELPER_FILE.split("\n").slice(0, 3).join("\n"));
    waiversIn(folder, waiver({ function: "twice", file: "rules.ts", from: "n.add(n)", to: "n" }));
    const result = run("test", folder);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, / waives a change to \S+rules\.ts:3\n/u);
    rmSync(join(folder, "tally.waivers.yaml"));
    const near = spawnSync(process.execPath, [cli, "test", "tally.contract.yaml"], { cwd: folder, encoding: "utf8" });
    assert.match(near.stdout, /^rules\.ts:3 error: breaks \S+killed-mutant\n/mu);
  });
});

test("a waivers file that is not a list of complete waivers is a problem, and waives nothing", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const path = waiversIn(folder, waiver({ reason: "" }));
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, breaks(`${path}:1`, "well-formed-waiver"));
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("since a base, an unchanged contract in a subfolder of the repository gets no mutant", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const inner = join(folder, "contracts");
    mkdirSync(inner);
    for (const entry of readdirSync(folder)) if (entry !== "contracts") renameSync(join(folder, entry), join(inner, entry));
    committed(folder);
    assert.equal(run("test", inner).stdout, "");
    edit(join(inner, "tally.features", "double.feature"), "double of 0", "twice 0");
    assert.match(run("test", inner).stdout, /error: breaks \S+killed-mutant/u);
  });
});
