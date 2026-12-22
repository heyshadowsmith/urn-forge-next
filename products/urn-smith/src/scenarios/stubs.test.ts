import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const STUBS = fileURLToPath(new URL("../../fixtures/stubs", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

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

const lines = (...text: string[]): string => `${text.join("\n")}\n`;

test("build writes a stub for each output of each operation whose body is none, one for each compiled body, and one for each rule", () => {
  withTally((_folder, features) => {
    assert.deepEqual(readdirSync(features).sort(), ["double.feature", "flip.feature", "is-negative.feature", "is-past-itself.feature", "is-zero.feature", "ping.feature", "sign.feature", "small-check.feature", "unreachable.feature"]);
  });
});

test("a stub runs the operation with a generated input, and leaves its expected value as a hole", () => {
  withTally((_folder, features) => {
    assert.equal(
      readFileSync(join(features, "double.feature"), "utf8"),
      lines(
        "Feature: double",
        "  Two times the count",
        "  Gives the fixture an operation with one output and no body",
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

test("a stub of each output has an input that the output's guard holds for, and an output with no value has no hole", () => {
  withTally((_folder, features) => {
    assert.equal(
      readFileSync(join(features, "sign.feature"), "utf8"),
      lines(
        "Feature: sign",
        "  The size of the number, as negative or positive, or zero for 0",
        "  Gives the fixture an operation whose outputs a guard picks, and an output with no value",
        "",
        "  Scenario: sign gives negative",
        '    When I run "urn:acme:tally:operation:sign" with:',
        '      """',
        "      n: -1",
        '      """',
        '    Then the output is "negative":',
        '      """',
        '      """',
        "",
        "  Scenario: sign gives zero",
        '    When I run "urn:acme:tally:operation:sign" with:',
        '      """',
        "      n: 0",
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

test("a stub whose guard no generated input holds has a hole in its input too", () => {
  withTally((folder, features) => {
    const stub = join(features, "unreachable.feature");
    assert.match(readFileSync(stub, "utf8"), /When I run "urn:acme:tally:operation:unreachable" with:\n {6}"""\n {6}"""\n/u);
    const checked = run("check", folder);
    assert.equal(checked.status, 1);
    const unfilledInput = checked.stdout.split("\n").filter((line) => line.includes(`${RULE}filled-input`));
    assert.deepEqual(unfilledInput.map((line) => line.split(" ")[0]), [`${join(features, "is-past-itself.feature")}:6`, `${stub}:6`]);
    const unfilledScenario = checked.stdout.split("\n").filter((line) => line.includes(`${RULE}filled-scenario`));
    assert.deepEqual(
      unfilledScenario.map((line) => line.split(" ")[0]),
      ["double.feature:10", "flip.feature:10", "sign.feature:10", "sign.feature:26"].map((place) => join(features, place)),
    );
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
    assert.deepEqual(readdirSync(features).sort(), ["double.feature", "flip.feature", "is-negative.feature", "is-past-itself.feature", "is-zero.feature", "ping.feature", "sign.feature", "small-check.feature", "unreachable.feature"]);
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

const CORE = `import type { TallyImplementation } from "./tally.generated.ts";

export const implementation: TallyImplementation = {
  double: (input) => input.n.add(input.n) as never,
  sign: {
    negative: (input) => input.n.negate() as never,
    positive: (input) => input.n as never,
  },
};
`;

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

const fillAll = (folder: string, features: string, double: string): void => {
  fill(join(features, "double.feature"), [double]);
  appendFileSync(join(features, "double.feature"), DOUBLE_TWO);
  fill(join(features, "flip.feature"), ["0"]);
  fill(join(features, "sign.feature"), ["1", "1"]);
  writeFileSync(join(folder, "tally.implementation.ts"), CORE);
};

const PING = `Feature: ping

  Scenario: ping gives ok
    When I run "urn:acme:tally:operation:ping" with:
      """
      n: 0
      """
    Then the output is "ok"`;

const withoutUnreachable = (folder: string, features: string): void => {
  const contract = join(folder, "tally.contract.yaml");
  const text = readFileSync(contract, "utf8");
  writeFileSync(contract, text.slice(0, text.indexOf("  unreachable:\n")) + text.slice(text.indexOf("  ping:\n")));
  rmSync(join(features, "unreachable.feature"));
  rmSync(join(features, "is-past-itself.feature"));
  const rebuilt = run("build", "--out", folder, folder);
  assert.equal(rebuilt.status, 0, rebuilt.stdout);
};

const errorPlaces = (output: string): string[] => output.split("\n").filter((line) => line.includes(" error: ")).map((line) => line.split(" ").slice(0, 4).join(" "));

test("an output that no input reaches stays a gap, and an input that reaches another output breaks the contract", () => {
  withTally((folder, features) => {
    fillAll(folder, features, "0");
    const stub = join(features, "unreachable.feature");
    const contract = join(folder, "tally.contract.yaml");
    const condition = join(features, "is-past-itself.feature");
    const conditionStubText = readFileSync(condition, "utf8");
    writeFileSync(condition, conditionStubText.slice(0, conditionStubText.indexOf("  Scenario:")) + conditionStubText.slice(conditionStubText.lastIndexOf("  Scenario:")));
    const uncovered = `${contract}#/operations/is-past-itself error: breaks ${RULE}covered-condition`;
    writeFileSync(stub, readFileSync(stub, "utf8").replace('with:\n      """\n', 'with:\n      """\n      n: 0\n'));
    fill(stub, ["0"]);
    assert.deepEqual(errorPlaces(run("test", folder).stdout), [`${stub}:10 error: breaks ${RULE}step-value-fits-type`, uncovered]);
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
    fillAll(folder, features, "0");
    const tested = run("test", folder);
    assert.equal(tested.stdout, "");
    assert.equal(tested.status, 0);
  });
});

test("an output with no value needs a scenario that expects it, with no doc string and an input that its guard holds for", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(folder, features, "0");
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
    assert.deepEqual(problems(), [`${ping}:8 error: breaks ${RULE}scenario-shape`, `${contract}#/operations/ping/outputs/0 error: breaks ${RULE}covered-output`]);
    writeFileSync(ping, `${PING.replace('"ok"', '"lost"')}\n`);
    assert.deepEqual(problems(), [`${ping}:8 error: breaks ${RULE}step-value-fits-type`, `${contract}#/operations/ping/outputs/0 error: breaks ${RULE}covered-output`]);
    writeFileSync(ping, `${PING}\n`);
    writeFileSync(sign, filled.replace("n: 0", "n: 5"));
    assert.deepEqual(problems(), [`${sign}:20 error: breaks ${RULE}step-value-fits-type`]);
  });
});

test("an agent that fills a stub with a wrong answer fails test at that scenario", () => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    fillAll(folder, features, "1");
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
    const files = readdirSync(folder);
    assert.ok(files.includes("tally.implementation.ts"), files.join(", "));
    assert.deepEqual(files.filter((file) => file.endsWith(".core.ts")), []);
    assert.match(readFileSync(join(folder, "tally.implementation.ts"), "utf8"), /export const implementation: TallyImplementation = \{/u);
  });
});

test("test names the implementation file and the rule implementation-returns when the implementation throws as it loads", () => {
  withTally((folder) => {
    writeFileSync(join(folder, "tally.implementation.ts"), 'throw new Error("broken");\n');
    const tested = run("test", folder);
    assert.match(tested.stdout, new RegExp(`tally\\.implementation\\.ts error: breaks ${RULE}implementation-returns`, "u"));
  });
});

const conditionStub = (name: string, held: string, unheld: string): string =>
  ["true", "false"]
    .flatMap((answer) => [
      "",
      `  Scenario: ${name} gives ${answer}`,
      `    When I run "urn:acme:tally:operation:${name}" with:`,
      '      """',
      ...[answer === "true" ? held : unheld].filter((line) => line !== "").map((line) => `      ${line}`),
      '      """',
      '    Then the output is "result":',
      '      """',
      `      ${answer}`,
      '      """',
      "",
    ])
    .join("\n")
    .replaceAll("\n\n\n", "\n\n");

test("the stub of a condition has a scenario for true and one for false, each with an input that gives it", () => {
  withTally((_folder, features) => {
    const stub = readFileSync(join(features, "is-negative.feature"), "utf8");
    assert.equal(stub.slice(stub.indexOf("\n\n") + 1), conditionStub("is-negative", "n: -1", "n: 0"));
  });
});

const withWrittenConditions = (check: (folder: string, features: string, implement: (condition: string) => void) => void): void => {
  withTally((folder, features) => {
    withoutUnreachable(folder, features);
    const contract = join(folder, "tally.contract.yaml");
    const text = readFileSync(contract, "utf8");
    const from = text.indexOf("    body:", text.indexOf("  is-negative:\n"));
    const to = text.indexOf("\n  ", text.indexOf("decimal: 0", from)) + 1;
    writeFileSync(contract, `${text.slice(0, from)}    body: none\n${text.slice(to)}`);
    for (const name of ["sign.feature", "is-negative.feature"]) rmSync(join(features, name));
    rmSync(join(folder, "tally.implementation.ts"));
    const rebuilt = run("build", "--out", folder, folder);
    assert.equal(rebuilt.status, 0, rebuilt.stdout);
    check(folder, features, (condition) => writeFileSync(join(folder, "tally.implementation.ts"), CORE.replace("  sign: {", `${condition}  sign: {`)));
  });
};

const fillWritten = (folder: string, features: string): void => {
  const implementation = readFileSync(join(folder, "tally.implementation.ts"), "utf8");
  const inputs = (name: string, values: string[]): void => {
    let index = 0;
    const path = join(features, name);
    writeFileSync(path, readFileSync(path, "utf8").replace(/( with:\n {6}""")\n( {6}""")/gu, (_match, head: string, tail: string) => `${head}\n      n: ${values[index++] ?? ""}\n${tail}`));
  };
  inputs("sign.feature", ["-1", "0", "1"]);
  inputs("is-negative.feature", ["-1", "0"]);
  fillAll(folder, features, "0");
  writeFileSync(join(folder, "tally.implementation.ts"), implementation);
};

test("a condition that the implementation computes leaves each input that it decides as a hole", () => {
  withWrittenConditions((folder, features) => {
    const stub = readFileSync(join(features, "is-negative.feature"), "utf8");
    assert.equal(stub.slice(stub.indexOf("\n\n") + 1), conditionStub("is-negative", "", ""));
    assert.equal(readFileSync(join(features, "sign.feature"), "utf8").match(/ with:\n {6}"""\n {6}"""\n/gu)?.length, 3);
    assert.match(readFileSync(join(folder, "tally.implementation.ts"), "utf8"), /isNegative: missing\(/u);
  });
});

test("test runs a condition that the implementation computes, and check does not", () => {
  withWrittenConditions((folder, features, implement) => {
    fillWritten(folder, features);
    const problems = (command: string): string[] => errorPlaces(run(command, folder).stdout);
    assert.deepEqual(problems("check"), []);
    assert.deepEqual(problems("test"), [`${join(folder, "tally.implementation.ts")} error: breaks ${RULE}implementation-present`]);
    implement("  isNegative: (input) => input.n.toString().startsWith(\"-\"),\n");
    assert.deepEqual(problems("test"), []);
    implement("  isNegative: () => false,\n");
    assert.deepEqual(problems("check"), []);
    assert.deepEqual(problems("test"), [`${join(features, "is-negative.feature")}:5 error: breaks ${RULE}passing-scenario`, `${join(features, "sign.feature")}:5 error: breaks ${RULE}passing-scenario`]);
    implement('  isNegative: () => {\n    throw new Error("broken");\n  },\n');
    assert.deepEqual([...new Set(problems("test").map((line) => line.split(RULE)[1]))], ["implementation-returns"]);
    implement('  isNegative: (input) => {\n    if (input.n.toString().length > 2) throw new Error("broken");\n    return input.n.toString().startsWith("-");\n  },\n');
    assert.deepEqual(problems("test").sort(), ["is-negative", "sign"].map((name) => `${join(folder, "tally.contract.yaml")}#/operations/${name} error: breaks ${RULE}generated-inputs-pass`));
  });
});
