import assert from "node:assert/strict";
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkScenarios, cutUnreachable, everyCommand, generateAll, withoutKept, GENERATED, IS_NEGATIVE, scenario, STUBS, tallyImplementation, withFilledTally } from "../shell/tally.ts";

const RULE = "urn:urn-smith:scenario-checking:rule:";
const withTally = (check: (folder: string, features: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "tally-"));
  try {
    cpSync(STUBS, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    check(folder, join(folder, "tally.features"));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const STUB_FILES = ["double", "is-negative", "is-past-itself", "is-zero", "ping", "sign", "small-check", "unreachable"].map((name) => `${name}.feature`);

const lines = (...text: string[]): string => `${text.join("\n")}\n`;

test("generate scenario-stubs writes a stub for each output of each operation and for each rule", () => {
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

test("a stub whose guards are conditions has an input for each output with a value, and shows one for an output with no value, whose input stays a hole", () => {
  withTally((_folder, features) => {
    assert.equal(
      readFileSync(join(features, "sign.feature"), "utf8"),
      lines(
        "Feature: sign",
        "  The size of the number, as negative or positive, or zero for 0",
        "  Gives the fixture an operation whose outputs a guard picks, and an output with no value",
        "  Inputs for the scenarios below. The code picked them, so check each answer against the contract before you use one:",
        "  zero: { n: 0 }",
        "",
        "  Scenario: sign gives negative",
        '    When I run "urn:acme:tally:operation:sign" with:',
        '      """',
        "      n: -945",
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
        "      n: 1",
        '      """',
        '    Then the output is "positive":',
        '      """',
        '      """',
      ),
    );
  });
});

test("check scenarios names each hole of a stub at its step, the inputs and the expected values", () => {
  withTally((folder, features) => {
    const checked = checkScenarios(folder);
    assert.equal(checked.status, 1);
    const placesOf = (rule: string): string[] => checked.stdout.split("\n").filter((line) => line.includes(`${RULE}${rule}`)).map((line) => (line.split(" ")[0] ?? "").replace(`${features}/`, ""));
    assert.deepEqual(placesOf("filled-input"), ["is-negative.feature:9", "is-negative.feature:18", "is-past-itself.feature:8", "is-past-itself.feature:17", "is-zero.feature:9", "is-zero.feature:18", "sign.feature:17", "unreachable.feature:8", "unreachable.feature:16"]);
    assert.deepEqual(placesOf("filled-scenario"), ["double.feature:10", "sign.feature:12", "sign.feature:27", "unreachable.feature:11"]);
  });
});

test("generated files that cannot load valibot stop the stubs of the scenarios, with the cause", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-tally-"));
  try {
    const built = generateAll(folder, STUBS);
    assert.equal(built.status, 1, built.stdout + built.stderr);
    assert.deepEqual(built.stdout.split("\n").filter((line) => line !== "" && !line.startsWith("wrote ")), [
      `${join(folder, "runtime.ts")} error: breaks ${RULE}generated-files-load`,
      "  Must load, so that the scenarios can run",
      "  cause: Cannot find module 'valibot'",
    ]);
    assert.equal(existsSync(join(folder, "tally.features")), false);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("generate scenario-stubs runs the implementation in the sandbox, so it cannot end the command or write a file", () => {
  withTally((folder, features) => {
    rmSync(features, { recursive: true });
    const implementation = join(folder, "tally.implementation.ts");
    const text = readFileSync(implementation, "utf8");
    const written = join(folder, "written.txt");
    for (const effect of ["process.exit(0)", `process.getBuiltinModule("node:fs").writeFileSync(${JSON.stringify(written)}, "")`]) {
      const edited = text.replace("smallCheck: ({ value }) =>", `smallCheck: ({ value }) => ${effect} === undefined &&`);
      assert.notEqual(edited, text);
      writeFileSync(implementation, edited);
      const built = generateAll(folder, folder);
      assert.equal(built.status, 1, built.stdout + built.stderr);
      assert.ok(built.stdout.includes(`${implementation} error: breaks ${RULE}implementation-returns`), built.stdout);
      assert.equal(existsSync(written), false);
    }
  });
});

test("a second build keeps each stub as the agent left it", () => {
  withTally((folder, features) => {
    const stub = join(features, "double.feature");
    const edited = readFileSync(stub, "utf8").replace('    Then the output is "result":\n      """\n      """', '    Then the output is "result":\n      """\n      0\n      """');
    writeFileSync(stub, edited);
    const again = generateAll(folder, folder);
    assert.equal(again.status, 0, again.stdout);
    assert.equal(withoutKept(again.stdout), "");
    assert.equal(readFileSync(stub, "utf8"), edited);
  });
});

const TWICE = "(input) => input.n.add(input.n)";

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
  writeFileSync(path, readFileSync(path, "utf8").replace(/( with:\n {6}""")\n(?: {6}n: .*\n)?( {6}""")/gu, (_match, head: string, tail: string) => `${head}\n      n: ${values[index++] ?? ""}\n${tail}`));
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
  const rebuilt = generateAll(folder, folder);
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
    assert.deepEqual(errorPlaces(everyCommand(folder).stdout), [uncovered, `${stub}:7 error: breaks ${RULE}passing-scenario`]);
    rmSync(stub);
    assert.deepEqual(
      errorPlaces(everyCommand(folder).stdout),
      [...["0", "1"].map((index) => `${contract}#/operations/unreachable/outputs/${index} error: breaks ${RULE}covered-output`), uncovered],
    );
  });
});

test("an agent that fills each stub and writes the implementation passes test", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "0");
    const tested = everyCommand(folder);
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
      const [checked, tested] = [checkScenarios, everyCommand].map((command) => errorPlaces(command(folder).stdout));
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
    assert.deepEqual(errorPlaces(checkScenarios(folder).stdout), []);
    assert.deepEqual(errorPlaces(everyCommand(folder).stdout), [`${sign}:17 error: breaks ${RULE}passing-scenario`]);
  });
});

test("an agent that fills a stub with a wrong answer fails test at that scenario", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "1");
    const tested = everyCommand(folder);
    assert.equal(tested.status, 1);
    assert.deepEqual(
      tested.stdout.split("\n").filter((line) => line.includes(" error: ")).map((line) => line.split(" ")[0]),
      [`${join(features, "double.feature")}:5`],
    );
  });
});

test("generate implementation-stub writes the stub of the implementation as tally.implementation.ts, and no file named for the core", () => {
  withTally((folder) => {
    rmSync(join(folder, "tally.implementation.ts"));
    assert.equal(generateAll(folder, folder).status, 0);
    const files = readdirSync(folder);
    assert.ok(files.includes("tally.implementation.ts"), files.join(", "));
    assert.deepEqual(files.filter((file) => file.endsWith(".core.ts")), []);
    assert.match(readFileSync(join(folder, "tally.implementation.ts"), "utf8"), /export const implementation: TallyImplementation = \{\n(?:.+\n)* {2}isNegative: missing\(/u);
  });
});

test("test scenarios names the implementation file and the rule implementation-returns when the implementation throws as it loads", () => {
  withTally((folder) => {
    writeFileSync(join(folder, "tally.implementation.ts"), 'throw new Error("broken");\n');
    const tested = everyCommand(folder);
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

test("test scenarios runs a condition of the implementation, and check scenarios does not", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(features, "0");
    const problems = (command: typeof everyCommand): string[] => errorPlaces(command(folder).stdout);
    implement(folder, '  isNegative: () => {\n    throw new Failure("urn:acme:tally:operation:is-negative", "is not written yet");\n  },\n');
    writeFileSync(join(folder, "tally.implementation.ts"), readFileSync(join(folder, "tally.implementation.ts"), "utf8").replace("\n\n", '\nimport { Failure } from "./runtime.ts";\n\n'));
    assert.deepEqual(problems(checkScenarios), []);
    assert.deepEqual(problems(everyCommand), [`${join(folder, "tally.implementation.ts")} error: breaks ${RULE}implementation-present`]);
    implement(folder);
    assert.deepEqual(problems(everyCommand), []);
    implement(folder, "  isNegative: () => false,\n");
    assert.deepEqual(problems(checkScenarios), []);
    assert.deepEqual(problems(everyCommand), [`${join(features, "is-negative.feature")}:8 error: breaks ${RULE}passing-scenario`, `${join(features, "sign.feature")}:7 error: breaks ${RULE}passing-scenario`]);
    implement(folder, '  isNegative: () => {\n    throw new Error("broken");\n  },\n');
    assert.deepEqual([...new Set(problems(everyCommand).map((line) => line.split(RULE)[1]))], ["implementation-returns", "generated-inputs-pass"]);
    implement(folder, '  isNegative: (input) => {\n    if (input.n.toString().length > 2) throw new Error("broken");\n    return input.n.toString().startsWith("-");\n  },\n');
    assert.deepEqual(problems(everyCommand).filter((line) => !line.endsWith("killed-mutant")).sort(), ["is-negative", "sign"].map((name) => `${join(folder, "tally.contract.yaml")}#/operations/${name} error: breaks ${RULE}generated-inputs-pass`));
  });
});

test("test scenarios names each operation that is not written yet, and not only the first", () => {
  const unwritten = (name: string): string => `() => { throw new Failure("urn:acme:tally:operation:${name}", "is not written yet"); }`;
  withFilledTally(tallyImplementation('import { Failure } from "./runtime.ts";', unwritten("double"), `  isNegative: ${unwritten("is-negative")},\n`), scenario("double", "2", "result", "4"), (folder) => {
    const lines = everyCommand(folder).stdout.split("\n");
    const at = lines.indexOf(`${join(folder, "tally.implementation.ts")} error: breaks urn:urn-smith:scenario-checking:rule:implementation-present`);
    assert.deepEqual(lines.slice(at + 2, at + 4), ["  found: not written: urn:acme:tally:operation:double, urn:acme:tally:operation:is-negative", "  fix: Write double, isNegative in the implementation"], lines.join("\n"));
  });
});
