import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readWaivers } from "../shell/implementation-files.ts";
import { checkScenarios, cli, generateAll, GENERATED, run, scenario, tallyImplementation, withFilledTally } from "../shell/tally.ts";

const challenge = (folder: string) => run("challenge", "scenarios", folder);
const unchanged = (folder: string): string => `${join(folder, "tally.implementation.ts")} has no change since HEAD, so challenge scenarios changed no code in it\n`;

const RULE = "urn:urn-smith:scenario-checking:rule:";
const withTally = (helpers: string, double: string, doubleScenario: string, check: (folder: string) => void): void => withFilledTally(tallyImplementation(helpers, double), doubleScenario, check);

const lineOf = (folder: string, text: string): string => {
  const path = join(folder, "tally.implementation.ts");
  return `${path}:${String(readFileSync(path, "utf8").split("\n").findIndex((line) => line.includes(text)) + 1)}`;
};

test("an implementation whose scenarios catch each change to it passes the mutation gate", () => {
  withTally("", "(input) => input.n.add(input.n)", scenario("double", "2", "result", "4"), (folder) => {
    const result = challenge(folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("a change to an implementation that no scenario catches is a surviving mutant, with the change", () => {
  withTally("", "(input) => input.n.add(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.split("\n"), [
      `${lineOf(folder, "double:")} error: breaks ${RULE}killed-mutant`,
      "  Must make a scenario fail when this line of the implementation changes",
      "  fix: Add a scenario of double with this input, or one like it, and the answer that the contract gives",
      "  change: `input.n.add(input.n)` to `input.n`",
      "  input: { n: 1 }",
      "",
    ]);
    assert.equal(challenge(folder).stdout, result.stdout);
  });
});

test("a change that no generated input tells from the code is a note with the number of inputs, and the gate passes", () => {
  const code = 'import { Decimal } from "./runtime.ts";\nconst NONE = Decimal.of("0");\n';
  withTally(code, "(input) => input.n.add(input.n).add(NONE)", scenario("double", "2", "result", "4"), (folder) => {
    const result = challenge(folder);
    const lines = result.stdout.split("\n");
    const at = lines.indexOf("  change: `input.n.add(input.n).add(NONE)` to `input.n.add(input.n)`");
    assert.equal(lines[at - 1], `${lineOf(folder, "double:")} gave the same answers after a change`);
    assert.match(lines[at + 1] ?? "", /^ {2}tried: \d{2,} generated inputs$/u);
    assert.doesNotMatch(result.stdout, /killed-mutant/u);
    assert.equal(result.status, 0);
  });
});

test("a number in the code is tried as an input, so the edge that no scenario reaches is still a problem", () => {
  const code = 'import { Decimal } from "./runtime.ts";\nconst MOST = Decimal.of("57");\n';
  withTally(code, "(input) => (input.n.compare(MOST) > 0 ? MOST : input.n.add(input.n))", scenario("double", "2", "result", "4") + scenario("double", "90", "result", "57"), (folder) => {
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /change: `>` to `>=`\n {2}input: \{ n: 57 \}/u);
  });
});

test("a change that check types refuses is left out, unless an input gives a different answer", () => {
  const code = "const times = (n: Decimal, by?: Decimal): Decimal => (by !== undefined && n.compare(n) === 0 ? n.multiply(by) : n);\n";
  withTally(`import { Decimal } from "./runtime.ts";\n${code}`, '(input) => times(input.n, Decimal.of("2"))', scenario("double", "0", "result", "0"), (folder) => {
    const { stdout } = challenge(folder);
    assert.doesNotMatch(stdout, /change: `by !== undefined && n\.compare\(n\) === 0` to `n\.compare\(n\) === 0`/u);
    assert.match(stdout, /change: `by !== undefined && n\.compare\(n\) === 0` to `by !== undefined`/u);
    assert.match(stdout, /change: `n\.multiply\(by\)` to `n`\n {2}input: /u);
  });
});

test("a change to a helper shows an input of the operation that uses the helper", () => {
  const helper = 'import type { Decimal } from "./runtime.ts";\nconst twice = (n: Decimal): Decimal => n.add(n);\n';
  withTally(helper, "(input) => twice(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    assert.match(challenge(folder).stdout, /fix: Add a scenario of double with this input.*\n {2}change: `n\.add\(n\)` to `n`\n {2}input: \{ n: /u);
  });
});

test("a change to a helper outside the operations must be caught by a scenario of an operation", () => {
  const helper = "const twice = (n: Decimal): Decimal => n.add(n);\n";
  const imports = 'import type { Decimal } from "./runtime.ts";\n';
  withTally(imports + helper, "(input) => twice(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    const result = challenge(folder);
    assert.match(result.stdout, new RegExp(`^${lineOf(folder, "const twice").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "u"), result.stdout);
  });
  withTally(imports + helper, "(input) => twice(input.n)", scenario("double", "2", "result", "4"), (folder) => {
    assert.equal(challenge(folder).stdout, "");
  });
});

test("a change to a helper is caught when only a scenario of an operation that does not name the helper sees it", () => {
  const under = 'import { Decimal } from "./runtime.ts";\nconst under = (n: Decimal): boolean => n.compare(Decimal.of("0")) < 0;\n';
  const implementation = tallyImplementation(under, "(input) => input.n.add(input.n)", "  isNegative: (input) => under(input.n),\n");
  withFilledTally(implementation, scenario("double", "2", "result", "4"), (folder) => {
    writeFileSync(join(folder, "tally.features", "is-negative.feature"), `Feature: is-negative\n${scenario("is-negative", "-3", "result", "true")}${scenario("is-negative", "5", "result", "false")}`);
    const sign = (...inputs: string[]): void => writeFileSync(join(folder, "tally.features", "sign.feature"), `Feature: sign\n${inputs.join("")}`);
    const others = [scenario("sign", "-1", "negative", "1"), scenario("sign", "5", "positive", "5")];
    sign(...others, scenario("sign", "0", "zero"));
    assert.equal(challenge(folder).stdout, "");
    sign(...others);
    assert.match(challenge(folder).stdout, /change: `<` to `<=`/u);
  });
});

test("the mutation gate writes no file in the folder of the implementation", () => {
  withTally("", "(input) => input.n.add(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    const before = readdirSync(folder, { recursive: true }).sort();
    challenge(folder);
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
  withTally(helper, "(input) => twice(input.n)", scenario("double", "2", "result", "4"), (folder) => {
    const result = spawnSync(process.execPath, [cli, "challenge", "scenarios", folder], { encoding: "utf8", timeout: 120_000 });
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("a check scenario of a definition kills a change to the check of its rule in the implementation", () => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "gated-"));
  try {
    cpSync(fileURLToPath(new URL("../../fixtures/gated", import.meta.url)), folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout);
    const result = challenge(folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("the time limit of a mutant is three times the unchanged run, and at least 2 seconds", async () => {
  const { mutantLimit } = await import("../shell/run.ts");
  assert.deepEqual([mutantLimit(0), mutantLimit(500), mutantLimit(698), mutantLimit(2000)], [2000, 2000, 2094, 6000]);
});

test("the pool replaces a mutant worker once its heap passes 512 MB", async () => {
  const { workerSpent } = await import("../shell/run.ts");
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

const WEAK = "(input) => input.n.add(input.n)";
const survivorAt = (folder: string, text: string): RegExp => new RegExp(`^${lineOf(folder, text).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "mu");

test("with a base, an operation whose code, scenarios and contract match the base is not mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    const result = challenge(folder);
    assert.equal(result.stdout, unchanged(folder));
    assert.equal(result.status, 0);
  });
});

test("with no base named, the gate compares with HEAD, so only an uncommitted change is mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    assert.equal(challenge(folder).stdout, unchanged(folder));
    edit(join(folder, "tally.implementation.ts"), WEAK, "(value) => value.n.add(value.n)");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose code changed since the base is mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    edit(join(folder, "tally.implementation.ts"), WEAK, "(value) => value.n.add(value.n)");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose scenarios changed since the base is mutated, though its line numbers alone do not count", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    const feature = join(folder, "tally.features", "double.feature");
    edit(feature, "Feature: double\n", "Feature: double\n\n");
    assert.equal(challenge(folder).stdout, unchanged(folder));
    edit(feature, "Scenario: double of 0", "Scenario: double of nothing");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose part of the contract changed since the base is mutated", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    edit(join(folder, "tally.contract.yaml"), "description: Two times the count", "description: The count added to itself");
    assert.equal(generateAll(folder, folder).status, 0);
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("a change to a file that the implementation imports mutates each operation", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    const runtime = join(folder, "runtime.ts");
    const text = readFileSync(runtime, "utf8");
    writeFileSync(runtime, `${text}\n`);
    committed(folder);
    writeFileSync(runtime, text);
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("a changed helper is mutated, and an unchanged operation that calls it is not", () => {
  const imports = 'import type { Decimal } from "./runtime.ts";\n';
  const helper = "const twice = (n: Decimal): Decimal => n.add(n);\n";
  withTally(imports + helper, "(input) => twice(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    committed(folder);
    assert.equal(challenge(folder).stdout, unchanged(folder));
    edit(join(folder, "tally.implementation.ts"), helper, "const twice = (value: Decimal): Decimal => value.add(value);\n");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "const twice"));
  });
});

test("an implementation that the base does not have is mutated in full", () => {
  withTally("", WEAK, scenario("double", "0", "result", "0"), (folder) => {
    git(folder, "init", "-q");
    git(folder, "add", "tally.contract.yaml");
    git(folder, "commit", "-q", "-m", "base");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

const HELPER_FILE = 'import type { Decimal } from "./runtime.ts";\n\nexport const twice = (n: Decimal): Decimal => n.add(n);\nexport const same = (n: Decimal): Decimal => n.add(n).add(n.negate());\n';
const survivorIn = (path: string, line: number): RegExp => new RegExp(`^${`${path}:${String(line)}`.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "mu");

test("a change to a file that the implementation imports must be caught by a scenario too", () => {
  withTally('import { twice } from "./rules.ts";', "(input) => twice(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    const rules = join(folder, "rules.ts");
    writeFileSync(rules, HELPER_FILE.split("\n").slice(0, 3).join("\n"));
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorIn(rules, 3));
    edit(join(folder, "tally.features", "double.feature"), scenario("double", "0", "result", "0"), scenario("double", "2", "result", "4"));
    assert.equal(challenge(folder).stdout, "");
  });
});

test("a file that an imported file imports is mutated too", () => {
  withTally('import { twice } from "./parts/rules.ts";', "(input) => twice(input.n)", scenario("double", "0", "result", "0"), (folder) => {
    mkdirSync(join(folder, "parts"));
    writeFileSync(join(folder, "parts", "rules.ts"), 'import { plus } from "../sums.ts";\nimport type { Decimal } from "../runtime.ts";\n\nexport const twice = (n: Decimal): Decimal => plus(n, n);\n');
    writeFileSync(join(folder, "sums.ts"), 'import type { Decimal } from "./runtime.ts";\n\nexport const plus = (a: Decimal, b: Decimal): Decimal => a.add(b);\n');
    assert.match(challenge(folder).stdout, survivorIn(join(folder, "sums.ts"), 3));
  });
});

test("since a base, an imported file counts as changed whatever its quotes and its folder, and only its changed statements are mutated", () => {
  withTally("import { same, twice } from './parts/rules.ts';", "(input) => same(twice(input.n))", scenario("double", "0", "result", "0"), (folder) => {
    mkdirSync(join(folder, "parts"));
    const rules = join(folder, "parts", "rules.ts");
    writeFileSync(rules, HELPER_FILE.replace("./runtime.ts", "../runtime.ts"));
    committed(folder);
    assert.equal(challenge(folder).stdout, unchanged(folder));
    edit(rules, "twice = (n: Decimal): Decimal => n.add(n)", "twice = (value: Decimal): Decimal => value.add(value)");
    const { stdout } = challenge(folder);
    assert.match(stdout, survivorIn(rules, 3));
    assert.doesNotMatch(stdout, survivorIn(rules, 4));
  });
});

const ZERO = scenario("double", "0", "result", "0");
const TWICE = "(input) => input.n.add(input.n)";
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
    const result = challenge(folder);
    assert.equal(result.stdout, `${path}:2 waives a change to ${lineOf(folder, "double:")}\n  change: \`input.n.add(input.n)\` to \`input.n\`\n  reason: Shows the edge\n`);
    assert.equal(result.status, 0);
    assert.equal(checkScenarios(folder).stdout, "");
  });
});

test("a waiver of a change that a scenario catches, that is not there or that another waiver names is not needed", () => {
  withTally("", TWICE, scenario("double", "2", "result", "4"), (folder) => {
    committed(folder);
    const path = waiversIn(folder, waiver({}));
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, breaks(`${path}:1`, "needed-waiver"));
  });
  withTally("", TWICE, ZERO, (folder) => {
    const wrong = waiversIn(folder, waiver({ occurrence: "2" }));
    const missed = challenge(folder).stdout;
    assert.match(missed, breaks(`${wrong}:1`, "needed-waiver"));
    assert.match(missed, survivorAt(folder, "double:"));
    const path = waiversIn(folder, waiver({}) + waiver({}));
    const { stdout } = challenge(folder);
    assert.match(stdout, breaks(`${path}:6`, "needed-waiver"));
    assert.doesNotMatch(stdout, /killed-mutant/u);
  });
});

test("since a base, a waiver of a change to an operation that did not change is still used", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const path = waiversIn(folder, waiver({}));
    committed(folder);
    const result = challenge(folder);
    assert.match(result.stdout, new RegExp(`^${path.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}:1 waives a change`, "u"));
    assert.equal(result.status, 0);
  });
});

test("a waiver names a change to an imported file with the path of the file", () => {
  withTally('import { twice } from "./rules.ts";', "(input) => twice(input.n)", ZERO, (folder) => {
    writeFileSync(join(folder, "rules.ts"), HELPER_FILE.split("\n").slice(0, 3).join("\n"));
    waiversIn(folder, waiver({ function: "twice", file: "rules.ts", from: "n.add(n)", to: "n" }));
    const result = challenge(folder);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, / waives a change to \S+rules\.ts:3\n/u);
    rmSync(join(folder, "tally.waivers.yaml"));
    const near = spawnSync(process.execPath, [cli, "challenge", "scenarios", "tally.contract.yaml"], { cwd: folder, encoding: "utf8" });
    assert.match(near.stdout, /^rules\.ts:3 error: breaks \S+killed-mutant\n/mu);
  });
});

test("a waivers file that is not a list of complete waivers stops the challenge, and only check waivers tells what is wrong", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const path = waiversIn(folder, waiver({ reason: "" }));
    const stopped = challenge(folder);
    assert.equal(stopped.status, 1);
    assert.equal(stopped.stdout, `${join(folder, "tally.contract.yaml")} error: breaks ${RULE}earlier-command-passes\n  Must pass check waivers before challenge scenarios can change the code\n  found: tally.waivers.yaml\n  fix: Run urn-smith check waivers ${folder}, and fix what it finds\n`);
    const { status, stdout } = run("check", "waivers", folder);
    assert.equal(status, 1);
    assert.match(stdout, breaks(`${path}:1`, "well-formed-waiver"));
    const example = /^ {2}example:\n((?: {4}.+\n)+)/mu.exec(stdout)?.[1] ?? "";
    const read = readWaivers(waiversIn(folder, example.replace(/^ {4}/gmu, "")));
    assert.deepEqual([read.waivers.length, read.malformed], [1, []], stdout);
    rmSync(path);
    assert.deepEqual([run("check", "waivers", folder).status, challenge(folder).status], [0, 1]);
  });
});

test("since a base, an unchanged contract in a subfolder of the repository gets no mutant", () => {
  withTally("", TWICE, ZERO, (folder) => {
    const inner = join(folder, "contracts");
    mkdirSync(inner);
    for (const entry of readdirSync(folder)) if (entry !== "contracts") renameSync(join(folder, entry), join(inner, entry));
    committed(folder);
    assert.equal(challenge(inner).stdout, unchanged(inner));
    edit(join(inner, "tally.features", "double.feature"), "double of 0", "twice 0");
    assert.match(challenge(inner).stdout, /error: breaks \S+killed-mutant/u);
  });
});
