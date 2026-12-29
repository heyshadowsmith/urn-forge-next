import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { commandOf } from "../command.ts";
import { type Found, runCommand } from "../shell/commands.ts";
import { contractsIn } from "../shell/contract-files.ts";
import { domainsIn } from "../shell/feature-files.ts";
import { engineFor } from "../shell/sandbox.ts";
import { checkScenarios, everyCommand, generateAll, withoutKept, run } from "../shell/tally.ts";
import { propertyLines, runOf } from "./judge.ts";

const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";

const TREE = "urn:acme:trouble:definition:tree";
const operation = (name: string, input: string, value: string): string => `  ${name}:
    description: An operation of the test
    intent: Gives the test an implementation to grade
    type-parameters: none
    input: urn:acme:trouble:definition:${input}
    outputs:
      - result:
          value: ${value}
          rules: none
          when: always
    rules: none
`;

const CONTRACT = `contract:
  namespace: acme
  domain: trouble
  version: 1.0.0
  description: The trees and the texts of the test
  intent: Gives the test values that a command can crash or stall on
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  tree:
    description: A name and the trees below it
    intent: Gives the test a value that can hold itself
    type: object
    type-parameters: none
    properties:
      name: string
      kids:
        urn:urn-smith:core:definition:list-of:
          t: urn:acme:trouble:definition:tree
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - name
            - kids
  letters:
    description: A long text of letters
    intent: Gives the test a text whose longest value takes long to search for
    type: string
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:matches-pattern:
          pattern: "[A-Za-z]*"
      - urn:urn-smith:core:rule:at-most-characters:
          count: 20000
  stem:
    description: A long text
    intent: Types the input of size-of
    type: object
    type-parameters: none
    properties:
      letters: urn:acme:trouble:definition:letters
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - letters
rules: none
operations:
${operation("grow", "tree", "urn:acme:trouble:definition:tree")}${operation("size-of", "stem", "string")}${operation("grove", "tree", `\n            urn:urn-smith:core:definition:list-of:\n              t: ${TREE}`)}`;

const feature = (name: string, input: string, expected: string): string => `Feature: ${name}

  Scenario: ${name} gives its result
    When I run "urn:acme:trouble:operation:${name}" with:
      """
      ${input}
      """
    Then the output is "result":
      """
      ${expected}
      """
`;

const implementation = (grow: string, grove: string): string => `import type { TroubleImplementation } from "./trouble.generated.ts";

export const implementation: TroubleImplementation = {
  grow: (input) => ${grow},
  sizeOf: (input) => input.letters.slice(0, 1),
  grove: (input) => ${grove},
};
`;

interface Given {
  grow?: string;
  grove?: string;
  input?: string;
  expected?: string;
}

const LEAF = "{ name: a, kids: [] }";

const withTrouble = async ({ grow = "input", grove = "[input]", input = LEAF, expected = LEAF }: Given, check: (folder: string, features: string) => void | Promise<void>): Promise<void> => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "trouble-"));
  const features = join(folder, "trouble.features");
  try {
    mkdirSync(features);
    writeFileSync(join(folder, "trouble.contract.yaml"), CONTRACT);
    writeFileSync(join(folder, "trouble.implementation.ts"), implementation(grow, grove));
    writeFileSync(join(features, "grow.feature"), feature("grow", input, expected));
    writeFileSync(join(features, "size-of.feature"), feature("size-of", "letters: Ab", "A"));
    writeFileSync(join(features, "grove.feature"), feature("grove", LEAF, `[${LEAF}]`));
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    await check(folder, features);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const problems = (output: string): string[] => output.split("\n").filter((line) => line.includes(": breaks "));

test("a text with a pattern and a cap of 20000 characters stalls neither the stub that generate scenario-stubs writes nor the property run", async () => {
  await withTrouble({}, (folder, features) => {
    const tested = everyCommand(folder);
    assert.deepEqual([tested.status, tested.stdout, tested.stderr], [0, "", ""]);
    rmSync(join(features, "size-of.feature"));
    const built = generateAll(folder, folder);
    assert.deepEqual([built.status, withoutKept(built.stdout).trim()], [0, `wrote ${join(features, "size-of.feature")}`]);
    assert.match(readFileSync(join(features, "size-of.feature"), "utf8"), /letters: /u);
  });
});

test("an operation whose inputs take longer than the time budget breaks inputs-in-time, in test and in build", async () => {
  await withTrouble({}, async (folder, features) => {
    const contract = join(folder, "trouble.contract.yaml");
    const late = async (...words: string[]): Promise<Found> => runCommand(commandOf(words)!, () => undefined, -1);
    assert.deepEqual(problems((await late("test", "inputs", folder)).errors.join("\n")), ["grow", "size-of", "grove"].map((name) => `${contract}#/operations/${name} error: breaks ${RULE}inputs-in-time`));
    rmSync(join(features, "size-of.feature"));
    const stubs = await late("generate", "scenario-stubs", "--out", folder, folder);
    assert.deepEqual(stubs.written, [join(features, "size-of.feature")]);
    assert.deepEqual(problems(stubs.warnings.join("\n")), [`${contract}#/operations/size-of warning: breaks ${RULE}inputs-in-time`]);
    assert.match(readFileSync(join(features, "size-of.feature"), "utf8"), /with:\n {6}"""\n {6}"""\n/u);
  });
});

test("an operation that answers its inputs too slowly ends with a problem, the number of inputs that it answered and the last input", async () => {
  await withTrouble({}, async (folder) => {
    const [domain] = domainsIn(contractsIn([folder]).files);
    let started = 0;
    const startLimit = () => {
      started += 1;
      const answers = started % 2 === 0;
      let asked = 0;
      return () => {
        asked += 1;
        return answers && asked > 3;
      };
    };
    const { lines } = await propertyLines(runOf(engineFor(folder), domain!), domain!, startLimit);
    const place = `${join(folder, "trouble.contract.yaml")}#/operations/grow`;
    assert.deepEqual(lines.slice(0, 3), [`${place} error: breaks ${RULE}inputs-in-time`, "  Must answer its generated inputs within the time budget", "  fix: Give the answer without a loop that grows with the input, such as one step for each day between two dates"]);
    assert.match(lines[3] ?? "", /^ {2}inputs: 4 of \d+$/u);
    assert.match(lines[4] ?? "", /^ {2}input: \{ .+ \}$/u);
  });
});

test("an operation whose inputs run out of time still runs on the inputs that it made, and shows at most 500 characters of one", async () => {
  await withTrouble({}, async (folder) => {
    const path = join(folder, "trouble.implementation.ts");
    writeFileSync(path, readFileSync(path, "utf8").replace("sizeOf: (input) => input.letters.slice(0, 1)", 'sizeOf: (input) => { if (input.letters.length > 5000) throw new Error("too long"); return "a"; }'));
    const [domain] = domainsIn(contractsIn([folder]).files);
    const limitedTo = (steps: number) => () => {
      let asked = 0;
      return () => (asked += 1) > steps;
    };
    const place = `${join(folder, "trouble.contract.yaml")}#/operations/size-of error: breaks ${RULE}`;
    const linesWith = async (steps: number): Promise<string[]> => (await propertyLines(runOf(engineFor(folder), domain!), domain!, limitedTo(steps))).lines;
    const sizes = Array.from({ length: 12 }, (_, index) => 2 ** index * 10);
    const runs: string[][] = [];
    for (const steps of sizes) runs.push(await linesWith(steps));
    const both = runs.find((lines) => lines.includes(`${place}inputs-in-time`) && lines.includes(`${place}generated-inputs-pass`));
    assert.notEqual(both, undefined);
    const shown = both!.slice(both!.indexOf(`${place}generated-inputs-pass`)).find((line) => line.startsWith("  input: "));
    assert.equal(shown?.length, "  input: ".length + 501);
    assert.ok(shown?.endsWith("…"));
  });
});

test("a generated file that someone broke is refused by check and test at that file, before it loads", async () => {
  await withTrouble({ expected: "{ name: b, kids: [] }" }, (folder) => {
    const path = join(folder, "trouble.generated.ts");
    writeFileSync(path, `${readFileSync(path, "utf8")}\nthrow new Error("a broken file");\n`);
    for (const command of [checkScenarios, everyCommand]) {
      const result = command(folder);
      assert.equal(result.status, 1, command.name);
      assert.deepEqual(result.stdout.split("\n").slice(0, 4), [
        `${path} error: breaks ${RULE}generated-files-current`,
        "  Must be the file that generate code writes from the contract now",
        `  fix: Run urn-smith generate code --out ${folder} ${folder}`,
        "",
      ]);
    }
  });
});

test("an implementation that does not load is refused with the cause, and check scenarios does not read it", async () => {
  await withTrouble({}, (folder) => {
    const path = join(folder, "trouble.implementation.ts");
    writeFileSync(path, 'throw new Error("a broken file");\n');
    assert.equal(checkScenarios(folder).stdout, "");
    const checked = everyCommand(folder);
    assert.equal(checked.status, 1);
    assert.deepEqual(problems(checked.stdout), [`${path} error: breaks ${RULE}implementation-returns`]);
    assert.match(checked.stdout, /^ {2}cause: a broken file$/mu);
    rmSync(path);
    assert.equal(checkScenarios(folder).stdout, "");
    assert.deepEqual(problems(everyCommand(folder).stdout), [`${path} error: breaks ${RULE}implementation-present`]);
  });
});

test("a broken file of a domain that is used through another domain is refused at that file", async () => {
  await withTrouble({}, (folder) => {
    const small = (domain: string, uses: string, type: string): string => `contract:
  namespace: acme
  domain: ${domain}
  version: 1.0.0
  description: A small domain of the test
  intent: Gives the test a domain that another one uses
uses:${uses}
definitions:
  value:
    description: A value of the test
    intent: Gives the test a type to use
    type: ${type}
    type-parameters: none
    rules: none
rules: none
operations: none
`;
    writeFileSync(join(folder, "leaf.contract.yaml"), small("leaf", " none", "string"));
    writeFileSync(join(folder, "middle.contract.yaml"), small("middle", "\n  urn:acme:leaf: 1.0.0", "urn:acme:leaf:definition:value"));
    writeFileSync(join(folder, "trouble.contract.yaml"), CONTRACT.replace("definitions:\n", "  urn:acme:middle: 1.0.0\ndefinitions:\n").replace("      name: string", "      name: urn:acme:middle:definition:value"));
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout);
    assert.deepEqual(problems(checkScenarios(folder).stdout), []);
    const path = join(folder, "leaf.generated.ts");
    writeFileSync(path, 'throw new Error("a broken file");\n');
    assert.deepEqual(problems(checkScenarios(folder).stdout), [`${path} error: breaks ${RULE}generated-files-current`]);
  });
});

test("a doc string whose alias holds itself, or whose aliases grow without end, breaks step-value-fits-type at its step", async () => {
  const bomb = `[&a [x, x, x, x, x, x, x, x, x], &b [*a, *a, *a, *a, *a, *a, *a, *a, *a], &c [*b, *b, *b, *b, *b, *b, *b, *b, *b], [*c, *c, *c, *c, *c, *c, *c, *c, *c]]`;
  for (const kids of ["&kids [*kids]", "&kids [{ name: b, kids: [{ name: c, kids: *kids }] }]", bomb]) {
    await withTrouble({ input: `{ name: a, kids: ${kids} }` }, (folder, features) => {
      const checked = checkScenarios(folder);
      assert.deepEqual([checked.status, checked.stderr], [1, ""], kids);
      assert.deepEqual(problems(checked.stdout), [`${join(features, "grow.feature")}:4 error: breaks ${RULE}step-value-fits-type`], kids);
    });
  }
});

test("a doc string that uses an alias twice, with no cycle, is read as its values", async () => {
  const tree = "{ name: &n a, kids: [{ name: *n, kids: [] }, { name: *n, kids: [] }] }";
  await withTrouble({ input: tree, expected: tree }, (folder) => {
    const checked = checkScenarios(folder);
    assert.deepEqual([checked.status, checked.stdout], [0, ""]);
  });
});

test("an implementation that gives a value that holds itself breaks output-keeps-rules at its scenario, and test scenarios goes on", async () => {
  await withTrouble({ grow: "{\n    const kids: import(\"./trouble.generated.ts\").UncheckedTree[] = [];\n    const tree = { ...input, kids };\n    kids.push(tree);\n    return tree;\n  }" }, (folder, features) => {
    writeFileSync(join(features, "size-of.feature"), feature("size-of", "letters: Ab", "B"));
    const tested = run("test", "scenarios", folder);
    assert.deepEqual([tested.status, tested.stderr], [1, ""]);
    assert.deepEqual(problems(tested.stdout), [
      `${join(features, "grow.feature")}:3 error: breaks ${RULE}output-keeps-rules`,
      `${join(features, "size-of.feature")}:3 error: breaks ${RULE}passing-scenario`,
    ]);
  });
});

test("an output of a generic type that holds itself breaks output-keeps-rules at its scenario too", async () => {
  await withTrouble({ grove: "{\n    const kids: import(\"./trouble.generated.ts\").UncheckedTree[] = [];\n    const tree = { ...input, kids };\n    kids.push(tree);\n    return [tree];\n  }" }, (folder, features) => {
    const tested = run("test", "scenarios", folder);
    assert.deepEqual([tested.status, tested.stderr], [1, ""]);
    assert.deepEqual(problems(tested.stdout), [`${join(features, "grove.feature")}:3 error: breaks ${RULE}output-keeps-rules`]);
  });
});
