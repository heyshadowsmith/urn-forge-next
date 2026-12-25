import assert from "node:assert/strict";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { cutUnreachable, GENERATED, IS_NEGATIVE, run, scenario, STUBS, tallyImplementation, withFilledTally } from "../shell/tally.ts";

const RULE = "urn:urn-smith:scenario-checking:rule:";
const withTally = (check: (folder: string, features: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "tally-"));
  try {
    cpSync(STUBS, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    check(folder, join(folder, "tally.features"));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const STUB_FILES = ["double", "is-negative", "is-past-itself", "is-zero", "ping", "sign", "small-check", "unreachable"].map((name) => `${name}.feature`);

const lines = (...text: string[]): string => `${text.join("\n")}\n`;

test("build writes a stub for each output of each operation and for each rule", () => {
  withTally((_folder, features) => {
    assert.deepEqual(readdirSync(features).sort(), STUB_FILES);
  });
});

test("a stub runs the operation with a generated input, and leaves its expected value as a hole", () => {
  withTally((_folder, features) => {
    assert.equal(
      readFileSync(join(features, "double.feature"), "utf8"),
      lines(
        "Feature: double",
        "  Two times the count",
        "  Gives the fixture an operation with one output",
        "",
        "  Scenario: double gives result",
        '    When I run "urn:acme:tally:operation:double" with:',
        '      """',
        "      n: 0",
        '      """',
        '    Then the output is "result":',
        '      """',
        '      """',
      ),
    );
  });
});

test("a stub whose guards are conditions shows an example input and leaves each input as a hole, and an output with no value has no hole of its own", () => {
  withTally((_folder, features) => {
    assert.equal(
      readFileSync(join(features, "sign.feature"), "utf8"),
      lines(
        "Feature: sign",
        "  The size of the number, as negative or positive, or zero for 0",
        "  Gives the fixture an operation whose outputs a guard picks, and an output with no value",
        "  Example input: { n: 0 }",
        "",
        "  Scenario: sign gives negative",
        '    When I run "urn:acme:tally:operation:sign" with:',
        '      """',
        '      """',
        '    Then the output is "negative":',
        '      """',
        '      """',
        "",
        "  Scenario: sign gives zero",
        '    When I run "urn:acme:tally:operation:sign" with:',
        '      """',
        '      """',
        '    Then the output is "zero"',
        "",
        "  Scenario: sign gives positive",
        '    When I run "urn:acme:tally:operation:sign" with:',
        '      """',
        '      """',
        '    Then the output is "positive":',
        '      """',
        '      """',
      ),
    );
  });
});

test("check names each hole of a stub at its step, the inputs and the expected values", () => {
  withTally((folder, features) => {
    const checked = run("check", folder);
    assert.equal(checked.status, 1);
    const placesOf = (rule: string): string[] => checked.stdout.split("\n").filter((line) => line.includes(`${RULE}${rule}`)).map((line) => (line.split(" ")[0] ?? "").replace(`${features}/`, ""));
    assert.deepEqual(placesOf("filled-input"), ["is-negative.feature:7", "is-negative.feature:16", "is-past-itself.feature:7", "is-past-itself.feature:16", "is-zero.feature:7", "is-zero.feature:16", "sign.feature:7", "sign.feature:15", "sign.feature:21", "unreachable.feature:7", "unreachable.feature:15"]);
    assert.deepEqual(placesOf("filled-scenario"), ["double.feature:10", "sign.feature:10", "sign.feature:24", "unreachable.feature:10"]);
  });
});

test("a build into a folder that cannot load valibot still writes each stub, with each input left as a hole, and warns with the cause", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-tally-"));
  try {
    const built = run("build", "--out", folder, STUBS);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    assert.deepEqual(built.stdout.split("\n").filter((line) => line !== "" && !line.startsWith("wrote ")), [
      `${join(folder, "runtime.ts")} warning: breaks ${RULE}built-files-load`,
      "  Must load, so that the scenarios can run",
      "  fix: Correct the cause below, then run urn-smith build again",
      `  cause: Cannot find package 'valibot' imported from ${join(folder, "runtime.ts")}`,
    ]);
    const features = join(folder, "tally.features");
    assert.deepEqual(readdirSync(features).sort(), STUB_FILES);
    for (const file of readdirSync(features)) {
      const text = readFileSync(join(features, file), "utf8");
      assert.equal(text.match(/with:\n {6}"""\n {6}"""\n/gu)?.length, text.match(/When I (?:run|check)/gu)?.length, file);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("a second build keeps each stub as the agent left it", () => {
  withTally((folder, features) => {
    const stub = join(features, "double.feature");
    const edited = readFileSync(stub, "utf8").replace('    Then the output is "result":\n      """\n      """', '    Then the output is "result":\n      """\n      0\n      """');
    writeFileSync(stub, edited);
    const again = run("build", "--out", folder, folder);
    assert.equal(again.status, 0, again.stdout);
    assert.equal(again.stdout, "");
    assert.equal(readFileSync(stub, "utf8"), edited);
  });
});

const TWICE = "(input) => input.n.add(input.n) as never";

const fill = (path: string, answers: string[]): void => {
  let index = 0;
  writeFileSync(
    path,
    readFileSync(path, "utf8").replace(/( {4}Then the output is "[a-z]+":\n {6}""")\n( {6}""")/gu, (_match, head: string, tail: string) => `${head}\n      ${answers[index++] ?? ""}\n${tail}`),
  );
};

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

const inputs = (path: string, values: string[]): void => {
  let index = 0;
  writeFileSync(path, readFileSync(path, "utf8").replace(/( with:\n {6}""")\n( {6}""")/gu, (_match, head: string, tail: string) => `${head}\n      n: ${values[index++] ?? ""}\n${tail}`));
};

const NINETY_NINE = `
  Scenario: a count of 99 is small
    When I run "urn:acme:tally:operation:small-check" with:
      """
      value: 99
      """
    Then the output is "result":
      """
      true
      """
`;

const fillAll = (features: string, double: string): void => {
  fill(join(features, "double.feature"), [double]);
  appendFileSync(join(features, "double.feature"), DOUBLE_TWO);
  appendFileSync(join(features, "small-check.feature"), NINETY_NINE);
  inputs(join(features, "sign.feature"), ["-1", "0", "1"]);
  inputs(join(features, "is-negative.feature"), ["-1", "0"]);
  inputs(join(features, "is-zero.feature"), ["0", "1"]);
  fill(join(features, "sign.feature"), ["1", "1"]);
};

const PING = `Feature: ping

  Scenario: ping gives ok
    When I run "urn:acme:tally:operation:ping" with:
      """
      n: 0
      """
    Then the output is "ok"`;

const implement = (folder: string, isNegative = IS_NEGATIVE): void => writeFileSync(join(folder, "tally.implementation.ts"), tallyImplementation("", TWICE, isNegative));

const withoutUnreachable = (folder: string, features: string): void => {
  cutUnreachable(folder);
  implement(folder);
  rmSync(join(features, "unreachable.feature"));
  rmSync(join(features, "is-past-itself.feature"));
  const rebuilt = run("build", "--out", folder, folder);
  assert.equal(rebuilt.status, 0, rebuilt.stdout);
};

const errorPlaces = (output: string): string[] => output.split("\n").filter((line) => line.includes(" error: ")).map((line) => line.split(" ").slice(0, 4).join(" "));

test("an output that no input reaches stays a gap, and an input that reaches another output breaks the contract", () => {
  withTally((folder, features) => {
    fillAll(features, "0");
    const stub = join(features, "unreachable.feature");
    const contract = join(folder, "tally.contract.yaml");
    const condition = join(features, "is-past-itself.feature");
    const conditionStubText = readFileSync(condition, "utf8");
    writeFileSync(condition, conditionStubText.slice(0, conditionStubText.indexOf("  Scenario:")) + conditionStubText.slice(conditionStubText.lastIndexOf("  Scenario:")));
    inputs(condition, ["0"]);
    inputs(stub, ["0", "0"]);
    const uncovered = `${contract}#/operations/is-past-itself error: breaks ${RULE}covered-condition`;
    fill(stub, ["0"]);
    assert.deepEqual(errorPlaces(run("test", folder).stdout), [`${stub}:6 error: breaks ${RULE}passing-scenario`, uncovered]);
    rmSync(stub);
    assert.deepEqual(
      errorPlaces(run("test", folder).stdout),
      [...["0", "1"].map((index) => `${contract}#/operations/unreachable/outputs/${index} error: breaks ${RULE}covered-output`), uncovered],
    );
  });
});

test("an agent that fills each stub and writes the implementation passes test", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "0");
    const tested = run("test", folder);
    assert.equal(tested.stdout, "");
    assert.equal(tested.status, 0);
  });
});

test("an output with no value needs a scenario that expects it, with no doc string and an input that its guard holds for", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "0");
    const ping = join(features, "ping.feature");
    const sign = join(features, "sign.feature");
    const contract = join(folder, "tally.contract.yaml");
    const filled = readFileSync(sign, "utf8");
    const problems = (): string[] => {
      const [checked, tested] = ["check", "test"].map((command) => errorPlaces(run(command, folder).stdout));
      assert.deepEqual(checked, tested);
      return checked ?? [];
    };
    assert.deepEqual(problems(), []);
    writeFileSync(ping, `${PING}:\n      """\n      any text at all\n      """\n`);
    assert.deepEqual(problems(), [`${ping}:8 error: breaks ${RULE}scenario-shape`]);
    writeFileSync(ping, `${PING.replace('"ok"', '"lost"')}\n`);
    assert.deepEqual(problems(), [`${ping}:8 error: breaks ${RULE}step-value-fits-type`, `${contract}#/operations/ping/outputs/0 error: breaks ${RULE}covered-output`]);
    writeFileSync(ping, `${PING}\n`);
    writeFileSync(sign, filled.replace("\n      n: 0", "\n      n: 5"));
    assert.deepEqual(errorPlaces(run("check", folder).stdout), []);
    assert.deepEqual(errorPlaces(run("test", folder).stdout), [`${sign}:16 error: breaks ${RULE}passing-scenario`]);
  });
});

test("an agent that fills a stub with a wrong answer fails test at that scenario", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "1");
    const tested = run("test", folder);
    assert.equal(tested.status, 1);
    assert.deepEqual(
      tested.stdout.split("\n").filter((line) => line.includes(" error: ")).map((line) => line.split(" ")[0]),
      [`${join(features, "double.feature")}:5`],
    );
  });
});

test("build writes the stub of the implementation as tally.implementation.ts, and no file named for the core", () => {
  withTally((folder) => {
    rmSync(join(folder, "tally.implementation.ts"));
    assert.equal(run("build", "--out", folder, folder).status, 0);
    const files = readdirSync(folder);
    assert.ok(files.includes("tally.implementation.ts"), files.join(", "));
    assert.deepEqual(files.filter((file) => file.endsWith(".core.ts")), []);
    assert.match(readFileSync(join(folder, "tally.implementation.ts"), "utf8"), /export const implementation: TallyImplementation = \{\n(?:.+\n)* {2}isNegative: missing\(/u);
  });
});

test("test names the implementation file and the rule implementation-returns when the implementation throws as it loads", () => {
  withTally((folder) => {
    writeFileSync(join(folder, "tally.implementation.ts"), 'throw new Error("broken");\n');
    const tested = run("test", folder);
    assert.match(tested.stdout, new RegExp(`tally\\.implementation\\.ts error: breaks ${RULE}implementation-returns`, "u"));
  });
});

const CONDITION_STUB = ["true", "false"]
  .flatMap((answer) => [
    "",
    `  Scenario: is-negative gives ${answer}`,
    '    When I run "urn:acme:tally:operation:is-negative" with:',
    '      """',
    '      """',
    '    Then the output is "result":',
    '      """',
    `      ${answer}`,
    '      """',
  ])
  .join("\n")
  .concat("\n");

test("the stub of a condition has a scenario for true and one for false, each with its input as a hole", () => {
  withTally((_folder, features) => {
    const stub = readFileSync(join(features, "is-negative.feature"), "utf8");
    assert.equal(stub.slice(stub.indexOf("\n\n") + 1), CONDITION_STUB);
  });
});

test("test runs a condition of the implementation, and check does not", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "0");
    const problems = (command: string): string[] => errorPlaces(run(command, folder).stdout);
    implement(folder, '  isNegative: () => {\n    throw new Failure("urn:acme:tally:operation:is-negative", "is not written yet");\n  },\n');
    writeFileSync(join(folder, "tally.implementation.ts"), readFileSync(join(folder, "tally.implementation.ts"), "utf8").replace("\n\n", '\nimport { Failure } from "./runtime.ts";\n\n'));
    assert.deepEqual(problems("check"), []);
    assert.deepEqual(problems("test"), [`${join(folder, "tally.implementation.ts")} error: breaks ${RULE}implementation-present`]);
    implement(folder);
    assert.deepEqual(problems("test"), []);
    implement(folder, "  isNegative: () => false,\n");
    assert.deepEqual(problems("check"), []);
    assert.deepEqual(problems("test"), [`${join(features, "is-negative.feature")}:6 error: breaks ${RULE}passing-scenario`, `${join(features, "sign.feature")}:6 error: breaks ${RULE}passing-scenario`]);
    implement(folder, '  isNegative: () => {\n    throw new Error("broken");\n  },\n');
    assert.deepEqual([...new Set(problems("test").map((line) => line.split(RULE)[1]))], ["implementation-returns"]);
    implement(folder, '  isNegative: (input) => {\n    if (input.n.toString().length > 2) throw new Error("broken");\n    return input.n.toString().startsWith("-");\n  },\n');
    assert.deepEqual(problems("test").sort(), ["is-negative", "sign"].map((name) => `${join(folder, "tally.contract.yaml")}#/operations/${name} error: breaks ${RULE}generated-inputs-pass`));
  });
});

test("test names each operation that is not written yet, and not only the first", () => {
  const unwritten = (name: string): string => `() => { throw new Failure("urn:acme:tally:operation:${name}", "is not written yet"); }`;
  withFilledTally(tallyImplementation('import { Failure } from "./runtime.ts";', unwritten("double"), `  isNegative: ${unwritten("is-negative")},\n`), scenario("double", "2", "result", "4"), (folder) => {
    const lines = run("test", folder).stdout.split("\n");
    const at = lines.indexOf(`${join(folder, "tally.implementation.ts")} error: breaks urn:urn-smith:scenario-checking:rule:implementation-present`);
    assert.deepEqual(lines.slice(at + 2, at + 4), ["  found: not written: urn:acme:tally:operation:double, urn:acme:tally:operation:is-negative", "  fix: Write double, isNegative in the implementation"], lines.join("\n"));
  });
});
