import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stringify } from "yaml";
import { TIME_ZONE_FILE } from "./emit/typescript/time-zone-use.ts";
import { atEachPlace, generateAll, withoutKept, GENERATED, run } from "./shell/tally.ts";

const RULE = "urn:urn-smith:scenario-checking:rule:";
const CORE = "urn:urn-smith:core";
const CHECKS = ["check contract", "check changes", "check scenarios", "check coverage", "check types", "check purity", "check waivers", "test scenarios", "test inputs", "challenge scenarios"] as const;
type Name = (typeof CHECKS)[number];
const RUNNING: Name[] = ["test scenarios", "test inputs", "challenge scenarios"];
const READS_GENERATED: Name[] = ["check scenarios", "check types", "check purity", ...RUNNING];

const about = { description: "A part of the test", intent: "Gives the test a part" };
const held = (name: string, type: string): Record<string, unknown> => ({ ...about, type: "object", "type-parameters": "none", properties: { [name]: type }, rules: [{ [`${CORE}:rule:required-properties`]: { properties: [name] } }] });
const operation = (input: string, value: string): Record<string, unknown> => ({ ...about, "type-parameters": "none", input, outputs: [{ result: { value, rules: "none", when: "always" } }], rules: "none" });

const COINS = {
  contract: { namespace: "acme", domain: "coins", version: "1.0.0", ...about },
  uses: { [CORE]: "0.1.0" },
  definitions: { coin: { ...about, type: "decimal", "type-parameters": "none", rules: [{ "urn:acme:coins:rule:whole": "none" }] }, given: held("value", "decimal") },
  rules: { whole: { ...about, check: "urn:acme:coins:operation:whole-check", "applies-to": ["decimal"], severity: "error", "failure-message": "Must be a whole number of coins" } },
  operations: { "whole-check": operation("urn:acme:coins:definition:given", "boolean") },
};

const PURSE = {
  contract: { namespace: "acme", domain: "purse", version: "1.0.0", ...about },
  uses: { [CORE]: "0.1.0", "urn:acme:coins": "1.0.0" },
  definitions: { held: held("coins", "urn:acme:coins:definition:coin"), added: held("more", "urn:acme:coins:definition:coin") },
  rules: "none",
  operations: { count: operation("urn:acme:purse:definition:held", "urn:acme:coins:definition:coin"), twice: operation("urn:acme:purse:definition:added", "urn:acme:coins:definition:coin") },
};

const doc = (text: string): string => `      """\n      ${text}\n      """`;
const scenario = (name: string, urn: string, input: string, output: string): string => `\n  Scenario: ${name}\n    When I run "urn:acme:${urn}" with:\n${doc(input)}\n    Then the output is "result":\n${doc(output)}\n`;
const REFUSAL = `\n  Scenario: a half coin\n    When I check a "urn:acme:coins:definition:coin" with:\n${doc("0.5")}\n    Then the value is refused by "urn:acme:coins:rule:whole"\n`;

const FILES: Record<string, string> = {
  "coins.contract.yaml": stringify(COINS, { aliasDuplicateObjects: false }),
  "purse.contract.yaml": stringify(PURSE, { aliasDuplicateObjects: false }),
  "coins.implementation.ts": 'import type { CoinsImplementation } from "./coins.generated.ts";\n\nexport const implementation: CoinsImplementation = {\n  wholeCheck: ({ value }) => !value.toString().includes("."),\n};\n',
  "purse.implementation.ts": 'import type { PurseImplementation } from "./purse.generated.ts";\n\nexport const implementation: PurseImplementation = {\n  count: ({ coins }) => coins,\n  twice: ({ more }) => more.add(more),\n};\n',
  "coins.features/whole-check.feature": `Feature: whole-check\n${scenario("one", "coins:operation:whole-check", "value: 1", "true")}${REFUSAL}`,
  "purse.features/count.feature": `Feature: count\n${scenario("three", "purse:operation:count", "coins: 3", "3")}`,
  "purse.features/twice.feature": `Feature: twice\n${scenario("two", "purse:operation:twice", "more: 3", "6")}`,
};

const withFolder = (files: Record<string, string>, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "purse-"));
  try {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(join(folder, name, ".."), { recursive: true });
      writeFileSync(join(folder, name), text);
    }
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const withPurse = (check: (folder: string) => void): void =>
  withFolder(FILES, (folder) => {
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    check(folder);
  });

const command = (name: string, ...paths: string[]) => run(...name.split(" "), ...paths);

const placesIn = (stdout: string): string[] => stdout.split("\n").flatMap((line) => (/^\S+ (?:error|warning): breaks /u.test(line) ? [line.replace(/ (?:error|warning): breaks \S+:rule:/u, " ")] : []));

const rulesIn = (stdout: string): string[] => [...new Set(placesIn(stdout).map((line) => line.split(" ")[1]!))].sort();

const filesIn = (folder: string): Record<string, [string, number]> =>
  Object.fromEntries(
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((file) => statSync(join(folder, file)).isFile())
      .map((file) => [file, [readFileSync(join(folder, file), "utf8"), statSync(join(folder, file)).mtimeMs]]),
  );

const edit = (path: string, from: string, to: string): void => {
  const text = readFileSync(path, "utf8");
  assert.ok(text.includes(from), `${from} is not in ${path}`);
  writeFileSync(path, text.replace(from, () => to));
};

const runFixes = (stdout: string): void => {
  const fixes = new Set([...stdout.matchAll(/^ {2}fix: Run urn-smith (generate .*)$/gmu)].map(([, words]) => words!));
  assert.ok(fixes.size > 0, stdout);
  for (const words of fixes) {
    const fixed = command(words);
    assert.equal(fixed.status, 0, fixed.stdout);
  }
};

test("a folder with no mistake passes each command with no output and verify with one line, and none of them changes a file", () => {
  withPurse((folder) => {
    const before = filesIn(folder);
    for (const name of CHECKS) {
      const { status, stdout, stderr } = command(name, folder);
      assert.deepEqual([status, stdout, stderr], [0, "", ""], name);
    }
    const { status, stdout } = command("verify", folder);
    assert.equal(status, 0);
    assert.match(stdout, /^passed: 2 contracts, \d+ operations, \d+ scenarios, [1-9]\d* changes\n$/u);
    assert.deepEqual(filesIn(folder), before);
  });
});

test("each command reports only its own rules in a folder that breaks many", () => {
  withPurse((folder) => {
    appendFileSync(join(folder, "purse.features/count.feature"), scenario("a typo", "purse:operation:count", "coins: many", "3"));
    edit(join(folder, "purse.features/twice.feature"), "      6\n", "      7\n");
    edit(join(folder, "coins.features/whole-check.feature"), REFUSAL, "");
    edit(join(folder, "purse.implementation.ts"), "more.add(more)", "(Date.now() > 0 ? more.add(more) : (more as never))");
    const before = filesIn(folder);
    const found = new Map(CHECKS.map((name) => [name, command(name, folder)]));
    const rules = CHECKS.map((name) => [name, rulesIn(found.get(name)!.stdout)]);
    assert.deepEqual(rules, [
      ["check contract", []],
      ["check changes", []],
      ["check scenarios", ["step-value-fits-type"]],
      ["check coverage", ["covered-rule"]],
      ["check types", ["unforced-types"]],
      ["check purity", ["pure-implementation"]],
      ["check waivers", []],
      ["test scenarios", ["earlier-command-passes", "implementation-returns"]],
      ["test inputs", ["generated-inputs-pass"]],
      ["challenge scenarios", ["earlier-command-passes"]],
    ]);
    const verified = command("verify", folder);
    assert.deepEqual([verified.status, verified.stdout], [1, `${found.get("check scenarios")!.stdout}stopped at urn-smith check scenarios\n`]);
    assert.deepEqual(filesIn(folder), before);
  });
});

test("each check gives the same answer when every function of the implementations throws", () => {
  withPurse((folder) => {
    appendFileSync(join(folder, "purse.features/count.feature"), scenario("a typo", "purse:operation:count", "coins: many", "3"));
    rmSync(join(folder, "purse.features/twice.feature"));
    const answers = (): string[] => CHECKS.filter((name) => name.startsWith("check ")).map((name) => command(name, folder).stdout);
    const before = answers();
    assert.notEqual(before.join(""), "");
    edit(join(folder, "coins.implementation.ts"), '({ value }) => !value.toString().includes(".")', '() => { throw new Error("broken"); }');
    edit(join(folder, "purse.implementation.ts"), "({ coins }) => coins", '() => { throw new Error("broken"); }');
    edit(join(folder, "purse.implementation.ts"), "({ more }) => more.add(more)", '() => { throw new Error("broken"); }');
    assert.deepEqual(answers(), before);
  });
});

test("each command names what is missing, and the fix that it prints brings it back", () => {
  withPurse((folder) => {
    const paths = [join(folder, "purse.contract.yaml"), join(folder, "coins.contract.yaml")];
    const own: Name[] = ["check types", "check purity", ...RUNNING];
    const cases: [string, string, Name[]][] = [
      ["coins.generated.ts", "generated-files-present", READS_GENERATED],
      ["runtime.ts", "generated-files-present", READS_GENERATED],
      ["purse.implementation.ts", "implementation-present", own],
      ["coins.implementation.ts", "implementation-present", own],
      ["purse.features", "scenarios-present", ["check scenarios", "check coverage", "test scenarios", "challenge scenarios"]],
    ];
    const kept = join(folder, "kept");
    for (const [file, rule, names] of cases) {
      const path = join(folder, file);
      for (const name of CHECKS) {
        renameSync(path, kept);
        const { status, stdout } = command(name, ...paths);
        if (names.includes(name)) {
          assert.deepEqual([status, placesIn(stdout)], [1, [`${path} ${rule}`]], `${name} without ${file}`);
          runFixes(stdout);
          assert.ok(existsSync(path), `${name} without ${file}`);
          assert.ok(!command(name, ...paths).stdout.startsWith(stdout.split("\n").slice(0, 2).join("\n") + "\n"), `${name} without ${file}`);
        } else assert.deepEqual([status, stdout], [0, ""], `${name} without ${file}`);
        rmSync(path, { recursive: true, force: true });
        renameSync(kept, path);
      }
    }
  });
});

test("an edited generated file and a runtime of another version are old for each command that reads them", () => {
  withPurse((folder) => {
    for (const file of ["purse.generated.ts", "runtime.ts", TIME_ZONE_FILE]) {
      const path = join(folder, file);
      const text = readFileSync(path, "utf8");
      writeFileSync(path, `${text}\n`);
      for (const name of CHECKS) assert.deepEqual(placesIn(command(name, folder).stdout), READS_GENERATED.includes(name) ? [`${path} generated-files-current`] : [], `${name} ${file}`);
      writeFileSync(path, text);
    }
  });
});

test("generate scenario-stubs names what the other generate commands must write first, and each fix writes it", () => {
  withPurse((folder) => {
    rmSync(join(folder, "purse.features"), { recursive: true });
    rmSync(join(folder, "coins.generated.ts"));
    rmSync(join(folder, "purse.implementation.ts"));
    const stubs = () => command("generate scenario-stubs --out", folder, folder);
    for (const place of [`${join(folder, "coins.generated.ts")} generated-files-present`, `${join(folder, "purse.implementation.ts")} implementation-present`]) {
      const { status, stdout } = stubs();
      assert.deepEqual([status, placesIn(stdout)], [1, [place]]);
      runFixes(stdout);
    }
    const { status, stdout } = stubs();
    assert.deepEqual([status, withoutKept(stdout)], [0, ["count", "twice"].map((name) => `wrote ${join(folder, "purse.features", `${name}.feature`)}\n`).join("")]);
    assert.equal(withoutKept(stubs().stdout), "");
  });
});

test("a contract with an error stops each other command, which names check contract and writes nothing", () => {
  withPurse((folder) => {
    const path = join(folder, "purse.contract.yaml");
    edit(path, "type: object", "type: objct");
    const before = filesIn(folder);
    for (const name of [...CHECKS.slice(1), "generate code --out", "generate implementation-stub --out", "generate scenario-stubs --out"]) {
      const { status, stdout } = name.endsWith("--out") ? command(name, folder, folder) : command(name, folder);
      assert.deepEqual([status, stdout], [1, `${path} error: breaks ${RULE}earlier-command-passes\n  Must pass check contract before ${name.replace(" --out", "")} can run\n  fix: Run urn-smith check contract ${folder}\n`], name);
    }
    assert.ok(command("verify", folder).stdout.endsWith("\nstopped at urn-smith check contract\n"));
    assert.deepEqual(filesIn(folder), before);
  });
});

test("a contract with no operation and no rule needs no features folder and no implementation", () => {
  const units = { contract: { namespace: "acme", domain: "units", version: "1.0.0", ...about }, uses: "none", definitions: { unit: { ...about, type: "string", "type-parameters": "none", rules: "none" } }, rules: "none", operations: "none" };
  withFolder({ "units.contract.yaml": stringify(units) }, (folder) => {
    assert.equal(command("generate code --out", folder, folder).status, 0);
    for (const name of [`generate implementation-stub --out ${folder}`, `generate scenario-stubs --out ${folder}`, ...CHECKS]) {
      const { status, stdout } = command(name, folder);
      assert.deepEqual([status, stdout], [0, ""], name);
    }
    assert.deepEqual([command("verify", folder).status, command("verify", folder).stdout], [0, "passed: 1 contract, 0 operations, 0 scenarios, 0 changes\n"]);
  });
});

test("test scenarios runs the filled scenario of a file, and names the file of one that is not filled", () => {
  withPurse((folder) => {
    const path = join(folder, "purse.features/count.feature");
    writeFileSync(path, `Feature: count\n${scenario("three", "purse:operation:count", "coins: 3", "4")}\n  Scenario: a second\n    When I run "urn:acme:purse:operation:count" with:\n      """\n      """\n    Then the output is "result":\n      """\n      """\n`);
    const { status, stdout } = command("test scenarios", folder);
    assert.equal(status, 1);
    assert.deepEqual(placesIn(stdout), [`${join(folder, "purse.contract.yaml")} earlier-command-passes`, `${path}:3 passing-scenario`]);
    assert.match(stdout, /^ {2}Must pass check scenarios before test scenarios can run each scenario\n {2}found: count\.feature\n/mu);
  });
});

test("a rule whose function throws is reported with the name of the function, in test scenarios and in test inputs", () => {
  withPurse((folder) => {
    edit(join(folder, "coins.implementation.ts"), '({ value }) => !value.toString().includes(".")', '() => {\n    throw new Error("no coins");\n  }');
    for (const [name, input] of [["test scenarios", ""], ["test inputs", "  input: { coins: 3 }\n"]] as const) {
      const { status, stdout, stderr } = command(name, folder);
      assert.deepEqual([status, stderr], [1, ""], name);
      assert.ok(stdout.includes(`implementation-returns\n  Must give an output, not throw\n  found: wholeCheck throws an error\n${input}  cause: no coins\n`), stdout);
    }
    assert.equal(command("check scenarios", folder).stdout, "");
  });
});

test("a crash at many places is printed once, with a line for each other place, also when the inputs differ", () => {
  withPurse((folder) => {
    edit(join(folder, "coins.implementation.ts"), '({ value }) => !value.toString().includes(".")', '() => {\n    throw new Error("no coins");\n  }');
    const place = `${join(folder, "purse.contract.yaml")}#/operations/`;
    const block = ["  Must give an output, not throw", "  found: wholeCheck throws an error", "  input: { coins: 3 }", "  cause: no coins"];
    const { stdout } = command("test inputs", folder);
    assert.ok(stdout.endsWith([`${place}count error: breaks ${RULE}implementation-returns`, ...block, `  also: ${place}twice`, ""].join("\n")), stdout);
    assert.deepEqual(placesIn(atEachPlace(stdout)).slice(-2), [`${place}count implementation-returns`, `${place}twice implementation-returns`]);
  });
});

test("two problems with the same place and another message stay two problems", () => {
  withPurse((folder) => {
    edit(join(folder, "purse.implementation.ts"), "=> coins,", "=> { throw new Error(\"one\"); },");
    edit(join(folder, "purse.implementation.ts"), "=> more.add(more),", "=> { throw new Error(\"two\"); },");
    const { stdout } = command("test scenarios", folder);
    assert.equal(placesIn(stdout).length, 2, stdout);
    assert.doesNotMatch(stdout, /also: /u);
  });
});

test("an example that a rule of the contract decides is judged by test scenarios, which names the function that decides the rule", () => {
  withPurse((folder) => {
    edit(join(folder, "coins.implementation.ts"), '!value.toString().includes(".")', 'value.toString() !== ""');
    assert.equal(command("check scenarios", folder).stdout, "");
    assert.match(command("test scenarios", folder).stdout, /step-value-fits-type\n.*\n {2}cause: .*\n {2}decided by: wholeCheck in the implementation\n/u);
  });
});

test("a type that the code forces stops neither test, because check types reports it", () => {
  withPurse((folder) => {
    edit(join(folder, "purse.implementation.ts"), "=> coins,", "=> coins as never,");
    assert.deepEqual(["check types", "test scenarios", "test inputs"].map((name) => rulesIn(command(name, folder).stdout)), [["unforced-types"], [], []]);
  });
});

const gitIn = (folder: string) => (...args: string[]): void => {
  const { status, stderr } = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], { cwd: folder, encoding: "utf8" });
  assert.equal(status, 0, stderr);
};

test("after a commit, challenge scenarios says that nothing changed, and with --base it finds the weak scenario", () => {
  withPurse((folder) => {
    const git = gitIn(folder);
    const path = join(folder, "purse.implementation.ts");
    writeFileSync(join(folder, "purse.features/twice.feature"), `Feature: twice\n${scenario("none", "purse:operation:twice", "more: 0", "0")}`);
    edit(path, "more.add(more)", "more");
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "-m", "base");
    edit(path, "=> more", "=> more.add(more)");
    git("commit", "-q", "-a", "-m", "work");
    const { status, stdout } = command("challenge scenarios", folder);
    assert.deepEqual([status, stdout], [0, ["coins", "purse"].map((name) => `${join(folder, `${name}.implementation.ts`)} has no change since HEAD, so challenge scenarios changed no code in it\n`).join("")]);
    const verified = command("verify", folder);
    assert.equal(verified.status, 0);
    assert.match(verified.stdout, /^passed: 2 contracts, \d+ operations, \d+ scenarios, 0 changes, because the code is the same as in HEAD\. To try all of it, add --base with an older commit\n$/u);
    for (const name of ["challenge scenarios --base HEAD~1", "verify --base HEAD~1"]) {
      const found = command(name, folder);
      assert.equal(found.status, 1, name);
      assert.deepEqual([...new Set(placesIn(found.stdout))], [`${path}:5 killed-mutant`], name);
    }
  });
});

test("verify names the code with no change when only some of the code has one", () => {
  withPurse((folder) => {
    const git = gitIn(folder);
    const path = join(folder, "purse.implementation.ts");
    edit(path, "more.add(more)", "more");
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "-m", "base");
    edit(path, "=> more", "=> more.add(more)");
    const { status, stdout } = command("verify", folder);
    assert.equal(status, 0, stdout);
    assert.match(stdout, /^\S+coins\.implementation\.ts has no change since HEAD, so challenge scenarios changed no code in it\npassed: 2 contracts, \d+ operations, \d+ scenarios, [1-9]\d* changes?\n$/u);
  });
});

test("verify --strict passes after a higher version, and lists what it allows", () => {
  withPurse((folder) => {
    const git = gitIn(folder);
    const [contract, feature] = [join(folder, "purse.contract.yaml"), join(folder, "purse.features/count.feature")];
    const gone = scenario("four", "purse:operation:count", "coins: 4", "4");
    appendFileSync(feature, gone);
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "-m", "base");
    edit(feature, gone, "");
    const stopped = command("verify --strict", folder);
    assert.deepEqual([stopped.status, placesIn(stopped.stdout)], [1, [`${contract} kept-promise`]]);
    edit(contract, "version: 1.0.0", "version: 1.0.1");
    const { status, stdout } = command("verify --strict", folder);
    assert.equal(status, 0, stdout);
    assert.match(stdout, /^\S+purse\.contract\.yaml allowed, because the version went from 1\.0\.0 to 1\.0\.1: no scenario "four"\n/u);
    assert.match(stdout, /\npassed: 2 contracts, [^\n]*\n$/u);
  });
});

test("a stub command keeps each file that exists, and says so", () => {
  withPurse((folder) => {
    const before = filesIn(folder);
    const old = "because a file that exists is never changed";
    const code = ["coins", "purse"].map((name) => `kept ${join(folder, `${name}.implementation.ts`)}, ${old}. check types names each operation that it does not have\n`);
    const implementations = command(`generate implementation-stub --out ${folder}`, folder);
    assert.deepEqual([implementations.status, implementations.stdout], [0, code.join("")]);
    const scenarios = command(`generate scenario-stubs --out ${folder}`, folder);
    assert.deepEqual([scenarios.status, scenarios.stdout], [0, `kept ${join(folder, "coins.features/whole-check.feature")}, ${old}. To get a new stub, move the old file away first\nkept 2 files in ${join(folder, "purse.features")}, ${old}. To get a new stub, move the old file away first\n`]);
    const contract = command(`generate contract-stub --out ${folder}`, "urn:acme:purse");
    assert.deepEqual([contract.status, contract.stdout], [0, `kept ${join(folder, "purse.contract.yaml")}, ${old}. To read the types and the rules, write a stub into another folder\n`]);
    assert.deepEqual(filesIn(folder), before);
  });
});

test("only verify --strict stops at a warning, with the exit code of that command", () => {
  withPurse((folder) => {
    edit(join(folder, "coins.contract.yaml"), "  coin:\n", "  coin:\n    deprecated: true\n");
    assert.equal(command("generate code --out", folder, folder).status, 0);
    const [loose, strict] = [command("verify", folder), command("verify --strict", folder)];
    assert.deepEqual([loose.status, strict.status], [0, 1], loose.stdout + strict.stdout);
    assert.ok(strict.stdout.endsWith("\nstopped at urn-smith check contract\n"), strict.stdout);
    assert.deepEqual([command("check contract", folder).status, command("check contract --strict", folder).status], [0, 1]);
  });
});
