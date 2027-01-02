import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkScenarios, cli, generateAll, GENERATED, run, scenario, tallyImplementation, withFilledTally } from "../shell/tally.ts";

const challenge = (folder: string) => run("challenge", "scenarios", folder);
const unchanged = (folder: string): string => `${join(folder, "tally.implementation.ts")} has no change since HEAD, so challenge scenarios changed no code in it\n`;

const RULE = "urn:urn-smith:scenario-checking:rule:";
const ZERO = scenario("double", "0", "result", "0");
const TWICE_RIGHT = `${ZERO}${scenario("double", "2", "result", "4")}`;
const withTally = (helpers: string, double: string, doubleScenario: string, check: (folder: string) => void): void => withFilledTally(tallyImplementation(helpers, double), doubleScenario, check);

const lineOf = (folder: string, text: string): string => {
  const path = join(folder, "tally.implementation.ts");
  return `${path}:${String(readFileSync(path, "utf8").split("\n").findIndex((line) => line.includes(text)) + 1)}`;
};

test("an implementation whose scenarios catch each change to it passes the mutation gate", () => {
  withTally("", "(input) => input.n.add(input.n)", TWICE_RIGHT, (folder) => {
    const result = challenge(folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("a change to an implementation that no scenario catches is a surviving mutant, with the change", () => {
  withTally("", "(input) => input.n.add(input.n)", ZERO, (folder) => {
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.split("\n"), [
      `${lineOf(folder, "double:")} error: breaks ${RULE}killed-mutant`,
      "  Must make a scenario fail when this line of the implementation changes",
      "  change: `input.n.add(input.n)` to `input.n`",
      "  input: { n: 1 }",
      "",
    ]);
    assert.equal(challenge(folder).stdout, result.stdout);
  });
});

test("a change that no generated input tells from the code is a note with the number of inputs, and the gate passes", () => {
  const code = 'import { Decimal } from "./runtime.ts";\nconst NONE = Decimal.of("0");\n';
  withTally(code, "(input) => input.n.add(input.n).add(NONE)", TWICE_RIGHT, (folder) => {
    const result = challenge(folder);
    const lines = result.stdout.split("\n");
    const at = lines.indexOf("  change: `input.n.add(input.n).add(NONE)` to `input.n.add(input.n)`");
    assert.equal(lines[at - 1], `${lineOf(folder, "double:")} gave the same answers after a change`);
    assert.match(lines[at + 1] ?? "", /^ {2}tried: \d{2,} generated inputs$/u);
    assert.doesNotMatch(result.stdout, /killed-mutant/u);
    assert.equal(result.status, 0);
  });
});

test("slow code gets the time that its inputs need, so a change that no input can show is still a note", () => {
  const code = `import { Decimal } from "./runtime.ts";\nconst NONE = Decimal.of("0");\nconst LONG = "${"a".repeat(23)}";\nconst slowly = (n: Decimal): Decimal => (/^(a+)+$/u.test(LONG.concat(n.toString())) ? NONE : n);\n`;
  withTally(code, "(input) => slowly(input.n).add(input.n).add(NONE)", TWICE_RIGHT, (folder) => {
    const result = challenge(folder);
    assert.match(result.stdout, /gave the same answers after a change\n {2}change: `slowly\(input\.n\)\.add\(input\.n\)\.add\(NONE\)` to `slowly\(input\.n\)\.add\(input\.n\)`\n {2}tried: \d{2,} generated inputs/u);
    assert.doesNotMatch(result.stdout, /killed-mutant/u);
    assert.equal(result.status, 0);
  });
});

test("a number in the code is tried as an input, so the edge that no scenario reaches is still a problem", () => {
  const code = 'import { Decimal } from "./runtime.ts";\nconst MOST = Decimal.of("57");\n';
  withTally(code, "(input) => (input.n.compare(MOST) > 0 ? MOST : input.n.add(input.n))", TWICE_RIGHT + scenario("double", "90", "result", "57"), (folder) => {
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /change: `>` to `>=`\n {2}input: \{ n: 57 \}/u);
  });
});

test("a change that check types refuses is left out, unless an input gives a different answer", () => {
  const code = "const times = (n: Decimal, by?: Decimal): Decimal => (by !== undefined && n.compare(n) === 0 ? n.multiply(by) : n);\n";
  withTally(`import { Decimal } from "./runtime.ts";\n${code}`, '(input) => times(input.n, Decimal.of("2"))', ZERO, (folder) => {
    const { stdout } = challenge(folder);
    assert.doesNotMatch(stdout, /change: `by !== undefined && n\.compare\(n\) === 0` to `n\.compare\(n\) === 0`/u);
    assert.match(stdout, /change: `by !== undefined && n\.compare\(n\) === 0` to `by !== undefined`/u);
    assert.match(stdout, /change: `n\.multiply\(by\)` to `n`\n {2}input: /u);
  });
});

test("a change to a helper shows an input of the operation that uses the helper", () => {
  const helper = 'import type { Decimal } from "./runtime.ts";\nconst twice = (n: Decimal): Decimal => n.add(n);\n';
  withTally(helper, "(input) => twice(input.n)", ZERO, (folder) => {
    assert.match(challenge(folder).stdout, / {2}change: `n\.add\(n\)` to `n`\n {2}input: \{ n: /u);
  });
});

test("a change to a helper outside the operations must be caught by a scenario of an operation", () => {
  const helper = "const twice = (n: Decimal): Decimal => n.add(n);\n";
  const imports = 'import type { Decimal } from "./runtime.ts";\n';
  withTally(imports + helper, "(input) => twice(input.n)", ZERO, (folder) => {
    const result = challenge(folder);
    assert.match(result.stdout, new RegExp(`^${lineOf(folder, "const twice").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} error: breaks ${RULE}killed-mutant\\n {2}`, "u"), result.stdout);
  });
  withTally(imports + helper, "(input) => twice(input.n)", TWICE_RIGHT, (folder) => {
    assert.equal(challenge(folder).stdout, "");
  });
});

test("a change to a helper is caught when only a scenario of an operation that does not name the helper sees it", () => {
  const under = 'import { Decimal } from "./runtime.ts";\nconst under = (n: Decimal): boolean => n.compare(Decimal.of("0")) < 0;\n';
  const implementation = tallyImplementation(under, "(input) => input.n.add(input.n)", "  isNegative: (input) => under(input.n),\n");
  withFilledTally(implementation, TWICE_RIGHT, (folder) => {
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
  withTally("", "(input) => input.n.add(input.n)", ZERO, (folder) => {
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
  withTally(helper, "(input) => twice(input.n)", TWICE_RIGHT, (folder) => {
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

const OCTAVE = `contract:
  namespace: acme
  domain: octave
  version: 1.0.0
  description: The root of a key
  intent: Gives the tests of the mutation gate a rule whose check gets only values that the rule accepts
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  key:
    description: A key with its root
    intent: Gives the rule an object
    type: object
    type-parameters: none
    properties:
      root: decimal
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - root
      - urn:acme:octave:rule:in-the-octave: none
  key-to-check:
    description: A key to check
    intent: Types the input of the check
    type: object
    type-parameters: none
    properties:
      value: urn:acme:octave:definition:key
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - value
rules:
  in-the-octave:
    description: The root is at most 11
    intent: Refuses a root above the octave
    applies-to:
      - object
    check: urn:acme:octave:operation:in-the-octave-check
    failure-message: Must be at most 11
    severity: error
operations:
  in-the-octave-check:
    description: True when the root is at most 11
    intent: Checks the rule in the implementation
    type-parameters: none
    input: urn:acme:octave:definition:key-to-check
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
`;

const keyChecked = (root: string): string => `
  Scenario: The root ${root}
    When I check a "urn:acme:octave:definition:key" with:
      """
      root: ${root}
      """
    Then the value is refused by "urn:acme:octave:rule:in-the-octave"
`;

const keyRun = (root: string): string => `
  Scenario: The root ${root}
    When I run "urn:acme:octave:operation:in-the-octave-check" with:
      """
      value:
        root: ${root}
      """
    Then the output is "result":
      """
      true
      """
`;

const withOctave = (scenarios: string, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "octave-"));
  try {
    mkdirSync(join(folder, "octave.features"));
    writeFileSync(join(folder, "octave.contract.yaml"), OCTAVE);
    writeFileSync(join(folder, "octave.implementation.ts"), 'import type { OctaveImplementation } from "./octave.generated.ts";\nimport { Decimal } from "./runtime.ts";\n\nexport const implementation: OctaveImplementation = {\n  inTheOctaveCheck: ({ value }) => value.root.compare(Decimal.of("11")) <= 0,\n};\n');
    writeFileSync(join(folder, "octave.features", "key.feature"), `Feature: key\n${scenarios}`);
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("a limit in the check of a rule is a problem until scenarios reach both of its sides", () => {
  withOctave(keyRun("3") + keyChecked("90"), (folder) => {
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /change: `"11"` to `"12"`\n {2}input: \{ value: \{ root: 12 \} \}/u);
    assert.match(result.stdout, /change: `<=` to `<`\n {2}input: \{ value: \{ root: 11 \} \}/u);
    assert.doesNotMatch(result.stdout, /gave the same answers/u);
  });
  withOctave(keyRun("11") + keyChecked("12"), (folder) => {
    const result = challenge(folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("the time limit of the inputs of a change is three times what the unchanged code takes for them, and at least 5 seconds", async () => {
  const { probeLimit } = await import("../shell/run.ts");
  assert.deepEqual([probeLimit(0), probeLimit(1000), probeLimit(3000)], [5000, 5000, 9000]);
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
  withTally("", WEAK, ZERO, (folder) => {
    committed(folder);
    const result = challenge(folder);
    assert.equal(result.stdout, unchanged(folder));
    assert.equal(result.status, 0);
  });
});

test("with no base named, the gate compares with HEAD, so only an uncommitted change is mutated", () => {
  withTally("", WEAK, ZERO, (folder) => {
    committed(folder);
    assert.equal(challenge(folder).stdout, unchanged(folder));
    edit(join(folder, "tally.implementation.ts"), WEAK, "(value) => value.n.add(value.n)");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose code changed since the base is mutated", () => {
  withTally("", WEAK, ZERO, (folder) => {
    committed(folder);
    edit(join(folder, "tally.implementation.ts"), WEAK, "(value) => value.n.add(value.n)");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("an operation whose scenarios changed since the base is mutated, though its line numbers alone do not count", () => {
  withTally("", WEAK, ZERO, (folder) => {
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
  withTally("", WEAK, ZERO, (folder) => {
    committed(folder);
    edit(join(folder, "tally.contract.yaml"), "description: Two times the count", "description: The count added to itself");
    assert.equal(generateAll(folder, folder).status, 0);
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "double:"));
  });
});

test("a change to a file that the implementation imports mutates each operation", () => {
  withTally("", WEAK, ZERO, (folder) => {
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
  withTally(imports + helper, "(input) => twice(input.n)", ZERO, (folder) => {
    committed(folder);
    assert.equal(challenge(folder).stdout, unchanged(folder));
    edit(join(folder, "tally.implementation.ts"), helper, "const twice = (value: Decimal): Decimal => value.add(value);\n");
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorAt(folder, "const twice"));
  });
});

test("an implementation that the base does not have is mutated in full", () => {
  withTally("", WEAK, ZERO, (folder) => {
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
  withTally('import { twice } from "./rules.ts";', "(input) => twice(input.n)", ZERO, (folder) => {
    const rules = join(folder, "rules.ts");
    writeFileSync(rules, HELPER_FILE.split("\n").slice(0, 3).join("\n"));
    const result = challenge(folder);
    assert.equal(result.status, 1);
    assert.match(result.stdout, survivorIn(rules, 3));
    edit(join(folder, "tally.features", "double.feature"), ZERO, TWICE_RIGHT);
    assert.equal(challenge(folder).stdout, "");
  });
});

test("a file that an imported file imports is mutated too", () => {
  withTally('import { twice } from "./parts/rules.ts";', "(input) => twice(input.n)", ZERO, (folder) => {
    mkdirSync(join(folder, "parts"));
    writeFileSync(join(folder, "parts", "rules.ts"), 'import { plus } from "../sums.ts";\nimport type { Decimal } from "../runtime.ts";\n\nexport const twice = (n: Decimal): Decimal => plus(n, n);\n');
    writeFileSync(join(folder, "sums.ts"), 'import type { Decimal } from "./runtime.ts";\n\nexport const plus = (a: Decimal, b: Decimal): Decimal => a.add(b);\n');
    assert.match(challenge(folder).stdout, survivorIn(join(folder, "sums.ts"), 3));
  });
});

test("since a base, an imported file counts as changed whatever its quotes and its folder, and only its changed statements are mutated", () => {
  withTally("import { same, twice } from './parts/rules.ts';", "(input) => same(twice(input.n))", ZERO, (folder) => {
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
  withTally("", TWICE, TWICE_RIGHT, (folder) => {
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
    assert.equal(stopped.stdout, `${join(folder, "tally.contract.yaml")} error: breaks ${RULE}earlier-command-passes\n  Must pass check waivers before challenge scenarios can change the code\n  found: tally.waivers.yaml\n  fix: Run urn-smith check waivers ${folder}\n`);
    const { status, stdout } = run("check", "waivers", folder);
    assert.equal(status, 1);
    assert.match(stdout, breaks(`${path}:1`, "well-formed-waiver"));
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
