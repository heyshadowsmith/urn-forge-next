import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const TOOLS = fileURLToPath(new URL("../../../../tools", import.meta.url));
const DOCTOR = join(TOOLS, "doctor");
const EXAMPLES = fileURLToPath(new URL("../../../../examples", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";
const BRANCH_BASE = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" }).trim();
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const filesUnder = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.endsWith(".test.ts"))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();

const suiteKey = ({ tool, baseTree, sources, lockfile, node }: { tool: string; baseTree: string; sources: string[]; lockfile: string; node: string }): string => {
  const hash = createHash("sha256");
  hash.update(`node ${/^v?(\d+)/u.exec(node)?.[1] ?? node}\nbase ${baseTree}\nlock ${lockfile}\n`);
  for (const folder of [tool, ...sources]) {
    for (const file of filesUnder(folder)) hash.update(`${relative(folder, file)}\n`).update(readFileSync(file)).update("\n");
  }
  return hash.digest("hex");
};

const SOURCE = fileURLToPath(new URL("..", import.meta.url));
const LOCKFILE = fileURLToPath(new URL("../../../../package-lock.json", import.meta.url));
const SUITES = process.env.PR_PREP_NO_CACHE ? undefined : join(execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: TOOLS, encoding: "utf8" }).trim(), "urn-smith-suites");
const baseTreeOf = (tool: string): string => {
  const found = spawnSync("git", ["rev-parse", `${BRANCH_BASE}:tools/${tool}`], { cwd: TOOLS, encoding: "utf8" });
  return found.status === 0 ? found.stdout.trim() : "none";
};

const scenarioLines = (path: string): string[] =>
  readFileSync(path, "utf8")
    .split("\n")
    .flatMap((line, index) => (line.trim().startsWith("Scenario:") ? [`${path}:${String(index + 1)}`] : []));

const withDoctor = (change: (folder: string) => void, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "doctor-"));
  try {
    cpSync(DOCTOR, folder, { recursive: true, filter: (source) => !source.endsWith(".test.ts") });
    change(folder);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("the key of a tool suite changes with the files of the tool, its tree at the base, the source of URN Smith, the lockfile and the Node major", () => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "suite-key-"));
  try {
    const tool = join(folder, "tool");
    const source = join(folder, "source");
    mkdirSync(join(tool, "tool.features"), { recursive: true });
    mkdirSync(source);
    writeFileSync(join(tool, "tool.features", "a.feature"), "Feature: a\n");
    writeFileSync(join(source, "run.ts"), "export {};\n");
    const key = (base: string, lock: string, node: string): string => suiteKey({ tool, baseTree: base, sources: [source], lockfile: lock, node });
    const first = key("tree-1", "lock-1", "v24.1.0");
    assert.equal(key("tree-1", "lock-1", "v24.9.0"), first);
    assert.notEqual(key("tree-2", "lock-1", "v24.1.0"), first);
    assert.notEqual(key("tree-1", "lock-2", "v24.1.0"), first);
    assert.notEqual(key("tree-1", "lock-1", "v26.0.0"), first);
    writeFileSync(join(tool, "tool.features", "a.feature"), "Feature: b\n");
    const changedTool = key("tree-1", "lock-1", "v24.1.0");
    assert.notEqual(changedTool, first);
    writeFileSync(join(source, "run.ts"), "export const a = 1;\n");
    assert.notEqual(key("tree-1", "lock-1", "v24.1.0"), changedTool);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("doctor has a feature file for each of its operations", () => {
  const { operations } = parse(readFileSync(join(DOCTOR, "doctor.contract.yaml"), "utf8")) as { operations: Record<string, unknown> };
  const expected = Object.keys(operations).map((name) => `${name}.feature`);
  assert.ok(expected.length > 0);
  assert.deepEqual(readdirSync(join(DOCTOR, "doctor.features")).filter((file) => file.endsWith(".feature")).sort(), expected.sort());
});

test("each tool with a features folder passes its scenarios, its property run and its mutation gate", () => {
  const tools = readdirSync(TOOLS, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() && readdirSync(join(TOOLS, entry.name)).some((file) => file.endsWith(".features")) ? [entry.name] : []));
  assert.deepEqual(tools, ["docs-check", "doctor", "eslint-plugin-no-comments", "github-retry", "pr-prep", "pr-summary", "risk-scan", "tool-build", "why-ledger"]);
  for (const name of tools) {
    const key = suiteKey({ tool: join(TOOLS, name), baseTree: baseTreeOf(name), sources: [SOURCE], lockfile: readFileSync(LOCKFILE, "utf8"), node: process.version });
    if (SUITES !== undefined && existsSync(join(SUITES, key))) continue;
    const result = run("test", "--base", BRANCH_BASE, join(TOOLS, name));
    assert.equal(result.stdout, "", name);
    assert.equal(result.status, 0, name);
    if (SUITES !== undefined) {
      mkdirSync(SUITES, { recursive: true });
      writeFileSync(join(SUITES, key), `${name}\n`);
    }
  }
});

test("doctor's scenarios cover each of its outputs, so check passes", () => {
  const result = run("check", DOCTOR);
  assert.equal(result.stdout, "");
  assert.equal(result.status, 0);
});

const gapsWithout = (file: string): string[] => {
  let gaps: string[] = [];
  withDoctor(
    (folder) => {
      rmSync(join(folder, "doctor.features", file));
    },
    (folder) => {
      const result = run("check", folder);
      assert.equal(result.status, 1);
      gaps = result.stdout
        .split("\n")
        .filter((line) => line.includes(` error: breaks ${RULE}`))
        .map((line) => line.replace(folder, "<folder>"));
    },
  );
  return gaps;
};

test("removing the scenarios of a doctor operation with no body fails check at its output", () => {
  assert.deepEqual(gapsWithout("major-of.feature"), [`<folder>/doctor.contract.yaml#/operations/major-of/outputs/0 error: breaks ${RULE}covered-output`]);
});

const withExamples = (change: (folder: string) => void, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "examples-"));
  try {
    cpSync(EXAMPLES, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    change(folder);
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("removing the scenarios of an example operation with a compiled body fails check at the operation", () => {
  withExamples(
    () => undefined,
    (folder) => {
      rmSync(join(folder, "invoice-management.features/calculate-subtotal.feature"));
      const result = run("check", folder);
      assert.equal(result.status, 1);
      const gaps = result.stdout.split("\n").filter((line) => line.includes(` error: breaks ${RULE}`)).map((line) => line.replace(folder, "<folder>"));
      assert.deepEqual(gaps, [`<folder>/invoice-management.contract.yaml#/operations/calculate-subtotal error: breaks ${RULE}compiled-body-covered`]);
    },
  );
});

test("the scenarios of the examples agree with each compiled body, so check and test pass", () => {
  withExamples(
    () => undefined,
    (folder) => {
      for (const command of ["check", "test"]) {
        const result = run(command, folder);
        assert.equal(result.stdout, "", command);
        assert.equal(result.status, 0, command);
      }
    },
  );
});

test("a changed constant in a compiled body of an example fails check and test at each scenario it changes, with a fix that says to stop and ask", () => {
  withExamples(
    (folder) => {
      const contract = join(folder, "account-management.contract.yaml");
      const text = readFileSync(contract, "utf8");
      const constant = "                right:\n                  decimal: 4\n";
      assert.equal(text.split(constant).length, 2);
      writeFileSync(contract, text.replace(constant, constant.replace("4", "5")));
    },
    (folder) => {
      const lines = scenarioLines(join(folder, "account-management.features", "evaluate-password-strength.feature"));
      for (const command of ["check", "test"]) {
        const result = run(command, folder);
        assert.equal(result.status, 1, command);
        assert.equal(
          result.stdout,
          [lines[0], lines[1]]
            .map((place) => `${place ?? ""} error: breaks ${RULE}scenario-matches-compiled-body\n  Must expect the value that the compiled body gives\n  fix: Stop, and ask the person who owns the contract whether the body or the scenario is wrong\n`)
            .join(""),
          command,
        );
      }
    },
  );
});

test("a doctor implementation that gives a wrong major number fails each scenario of major-of, and only those", () => {
  withDoctor(
    (folder) => {
      const core = join(folder, "doctor.implementation.ts");
      writeFileSync(core, readFileSync(core, "utf8").replace(/ \?\? "0"\)/u, ' ?? "1")'));
    },
    (folder) => {
      const result = run("test", folder);
      assert.equal(result.status, 1);
      const failed = result.stdout.split("\n").filter((line) => line.includes(` error: breaks ${RULE}`)).map((line) => line.split(" ")[0]);
      const lines = scenarioLines(join(folder, "doctor.features", "major-of.feature"));
      assert.deepEqual(failed, [lines[4], lines[5], lines[6]], result.stdout);
      assert.match(result.stdout, new RegExp(` error: breaks ${RULE}passing-scenario\\n {2}.+\\n {2}fix: .+`, "u"));
    },
  );
});

test("a doctor implementation that throws fails each scenario that reaches it", () => {
  withDoctor(
    (folder) => {
      const core = join(folder, "doctor.implementation.ts");
      writeFileSync(core, readFileSync(core, "utf8").replace(/valeVersionOf: .*$/mu, 'valeVersionOf: () => { throw new Error("broken"); },'));
    },
    (folder) => {
      const result = run("test", folder);
      const threw = result.stdout.split("\n").filter((line) => line.includes(`${RULE}implementation-returns`)).length;
      assert.equal(threw, 6, result.stdout);
    },
  );
});

test("a compiled body that calls a wrong implementation fails as the implementation, not as the body", () => {
  withDoctor(
    (folder) => {
      const core = join(folder, "doctor.implementation.ts");
      writeFileSync(core, readFileSync(core, "utf8").replace(/valeVersionOf: .*$/mu, 'valeVersionOf: () => "0.0.1",'));
    },
    (folder) => {
      const result = run("test", folder);
      assert.doesNotMatch(result.stdout, /scenario-matches-compiled-body/u);
      const failed = result.stdout.split("\n").filter((line) => line.includes(`${RULE}passing-scenario`)).map((line) => line.split(" ")[0] ?? "");
      assert.ok(failed.some((place) => place.includes("vale-ok.feature")), result.stdout);
      assert.equal(run("check", folder).stdout, "");
    },
  );
});

const REFUSALS = fileURLToPath(new URL("../../fixtures/refusals", import.meta.url));

const withSpans = (change: (feature: string) => string, check: (folder: string, feature: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "spans-"));
  try {
    cpSync(REFUSALS, folder, { recursive: true });
    const feature = join(folder, "spans.features", "length.feature");
    writeFileSync(feature, change(readFileSync(feature, "utf8")));
    assert.equal(run("build", "--out", folder, folder).status, 0);
    check(folder, feature);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const placesOf = (output: string): string[] =>
  output
    .split("\n")
    .filter((line) => line.includes(" error: "))
    .map((line) => `${line.split(" ")[0] ?? ""} ${(line.split(" ")[3] ?? "").replace(RULE, "")}`);

const lineOf = (path: string, text: string): string => `${path}:${String(readFileSync(path, "utf8").split("\n").findIndex((line) => line.includes(text)) + 1)}`;

test("an input refused by its definition or by the rule of its operation, and a value refused by its definition, pass", () => {
  withSpans(
    (text) => text,
    (folder) => {
      for (const command of ["check", "test"]) {
        const result = run(command, folder);
        assert.equal(result.stdout, "", command);
        assert.equal(result.status, 0, command);
      }
    },
  );
});

test("a number in a doc string keeps each digit of its source text", () => {
  withSpans(
    (text) => text.replace("      1.5\n", "      1.00000000000000000001\n"),
    (folder) => {
      for (const command of ["check", "test"]) {
        const result = run(command, folder);
        assert.equal(result.stdout, "", command);
        assert.equal(result.status, 0, command);
      }
    },
  );
});

test("a refusal by another rule than the one that refuses breaks the contract at its Then step, in check and in test", () => {
  withSpans(
    (text) => text.replace('input is refused by "urn:urn-smith:core:rule:at-least-bound"', 'input is refused by "urn:urn-smith:core:rule:at-most-fraction-digits"').replace('value is refused by "urn:urn-smith:core:rule:at-most-fraction-digits"', 'value is refused by "urn:urn-smith:core:rule:at-least-bound"'),
    (folder, feature) => {
      const expected = [`${lineOf(feature, 'input is refused by "urn:urn-smith:core:rule:at-most-fraction-digits"')} step-value-fits-type`, `${lineOf(feature, 'value is refused by "urn:urn-smith:core:rule:at-least-bound"')} step-value-fits-type`];
      assert.deepEqual(placesOf(run("check", folder).stdout), expected);
      assert.deepEqual(placesOf(run("test", folder).stdout), expected);
    },
  );
});

test("a refusal of a value that the contract accepts breaks the contract at its Then step", () => {
  withSpans(
    (text) => text.replace("start: -1", "start: 0").replace("      1.5\n", "      2\n"),
    (folder, feature) => {
      const expected = [`${lineOf(feature, 'refused by "urn:urn-smith:core:rule:at-least-bound"')} step-value-fits-type`, `${lineOf(feature, 'refused by "urn:urn-smith:core:rule:at-most-fraction-digits"')} step-value-fits-type`];
      assert.deepEqual(placesOf(run("test", folder).stdout), expected);
    },
  );
});

test("only test checks a refusal that the rule of an operation makes, because only test calls the operation", () => {
  withSpans(
    (text) => text.replace("start: 3\n      end: 1", "start: 1\n      end: 3"),
    (folder, feature) => {
      assert.deepEqual(placesOf(run("check", folder).stdout), []);
      assert.deepEqual(placesOf(run("test", folder).stdout), [`${lineOf(feature, 'refused by "urn:acme:spans:rule:ordered"')} step-value-fits-type`]);
    },
  );
});
