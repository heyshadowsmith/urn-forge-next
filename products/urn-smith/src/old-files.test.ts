import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stringify } from "yaml";
import { NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "./emit/typescript/time-zone-use.ts";
import { checkScenarios, everyCommand, generateAll, GENERATED, run } from "./shell/tally.ts";

const CORE = "urn:urn-smith:core";
const RULE = "urn:urn-smith:scenario-checking:rule:";


const about = { description: "A part of the shop", intent: "Gives the test a part" };

const contract = (domain: string, uses: Record<string, string>, definitions: Record<string, unknown>, operations: unknown): string =>
  stringify({ contract: { namespace: "acme", domain, version: "1.0.0", ...about }, uses: Object.keys(uses).length === 0 ? "none" : uses, definitions, rules: "none", operations }, { aliasDuplicateObjects: false });

const MONEY = (description = "An amount"): string => contract("money", {}, { cents: { ...about, description, type: "decimal", "type-parameters": "none", rules: "none" } }, "none");

const BILL = (...names: string[]): string =>
  contract("bill", { [CORE]: "0.1.0", "urn:acme:money": "1.0.0" }, {
    order: { ...about, type: "object", "type-parameters": "none", properties: Object.fromEntries(names.map((name) => [name, "urn:acme:money:definition:cents"])), rules: [{ [`${CORE}:rule:required-properties`]: { properties: names } }] },
  }, { total: { ...about, "type-parameters": "none", input: "urn:acme:bill:definition:order", outputs: [{ result: { value: "urn:acme:money:definition:cents", rules: "none", when: "always" } }], rules: "none" } });

const feature = (...names: string[]): string =>
  ["Feature: total", "", "  Scenario: One order", '    When I run "urn:acme:bill:operation:total" with:', '      """', ...names.map((name) => `      ${name}: 5`), '      """', '    Then the output is "result":', '      """', "      5", '      """', ""].join("\n");

const withShop = (check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "old-files-"));
  try {
    mkdirSync(join(folder, "bill.features"));
    writeFileSync(join(folder, "money.contract.yaml"), MONEY());
    writeFileSync(join(folder, "bill.contract.yaml"), BILL("price"));
    writeFileSync(join(folder, "bill.features", "total.feature"), feature("price"));
    writeFileSync(join(folder, "bill.implementation.ts"), 'import type { BillImplementation } from "./bill.generated.ts";\n\nexport const implementation: BillImplementation = { total: ({ price }) => price };\n');
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    assert.deepEqual([everyCommand(folder).stdout, checkScenarios(folder).stdout], ["", ""]);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const problem = (path: string, folder: string, ...paths: string[]): string =>
  `${path} error: breaks ${RULE}generated-files-current\n  Must be the file that generate code writes from the contract now\n  fix: Run urn-smith generate code --out ${folder} ${paths.join(" ")}\n`;

const runFix = (output: string): void => {
  const [, words = ""] = /^ {2}fix: Run urn-smith (.*)$/mu.exec(output) ?? [];
  const fixed = run(...words.split(" "));
  assert.equal(fixed.status, 0, fixed.stdout + fixed.stderr);
};

test("a contract with a new required property and correct examples gives one problem, which names the old file and the command to run", () => {
  withShop((folder) => {
    writeFileSync(join(folder, "bill.contract.yaml"), BILL("price", "tax"));
    writeFileSync(join(folder, "bill.features", "total.feature"), feature("price", "tax"));
    for (const command of [checkScenarios, everyCommand]) {
      const { status, stdout } = command(folder);
      assert.deepEqual([status, stdout], [1, problem(join(folder, "bill.generated.ts"), folder, folder)], command.name);
    }
    runFix(everyCommand(folder).stdout);
    assert.deepEqual([checkScenarios(folder).stdout, everyCommand(folder).stdout], ["", ""]);
  });
});

test("the fix names every path that the person gave, so it works for a contract that uses another", () => {
  withShop((folder) => {
    const paths = [join(folder, "bill.contract.yaml"), join(folder, "money.contract.yaml")];
    writeFileSync(join(folder, "bill.contract.yaml"), BILL("price", "tax"));
    writeFileSync(join(folder, "bill.features", "total.feature"), feature("price", "tax"));
    const { stdout } = checkScenarios(...paths);
    assert.equal(stdout, problem(join(folder, "bill.generated.ts"), folder, ...paths));
    runFix(stdout);
    assert.equal(checkScenarios(...paths).stdout, "");
  });
});

test("an old file of a contract that another one uses is found at that file", () => {
  withShop((folder) => {
    writeFileSync(join(folder, "money.contract.yaml"), MONEY("An amount in cents"));
    for (const command of [checkScenarios, everyCommand]) assert.equal(command(folder).stdout, problem(join(folder, "money.generated.ts"), folder, folder), command.name);
  });
});

test("an edited generated file and each file of another version of URN Smith are old, and the problem lists them", () => {
  withShop((folder) => {
    const files = ["bill.generated.ts", "runtime.ts", TIME_ZONE_FILE];
    const texts = files.map((file) => readFileSync(join(folder, file), "utf8"));
    for (const [index, file] of files.entries()) {
      writeFileSync(join(folder, file), `${texts[index]!}\n`);
      assert.equal(checkScenarios(folder).stdout, problem(join(folder, file), folder, folder), file);
      writeFileSync(join(folder, file), texts[index]!);
    }
    for (const [index, file] of files.entries()) writeFileSync(join(folder, file), `${texts[index]!}\n`);
    const { stdout } = everyCommand(folder);
    assert.match(stdout, /^ {2}found: 3 old files: bill\.generated\.ts, runtime\.ts, time-zone-data\.generated\.ts$/mu);
    runFix(stdout);
    assert.equal(everyCommand(folder).stdout, "");
  });
});

test("a generated file with the line ends of Windows, and time zone data that nothing uses, are not old", () => {
  withShop((folder) => {
    assert.equal(readFileSync(join(folder, TIME_ZONE_FILE), "utf8"), NO_TIME_ZONE_DATA);
    writeFileSync(join(folder, TIME_ZONE_FILE), readFileSync(new URL(`contracts/${TIME_ZONE_FILE}`, import.meta.url), "utf8"));
    const path = join(folder, "bill.generated.ts");
    writeFileSync(path, readFileSync(path, "utf8").replaceAll("\n", "\r\n"));
    assert.deepEqual([checkScenarios(folder).stdout, everyCommand(folder).stdout], ["", ""]);
  });
});

test("each file that generate code writes is needed: without it, test scenarios names that file, and the fix brings it back", () => {
  withShop((folder) => {
    const files = readdirSync(folder).filter((file) => file.endsWith(".ts") && file !== "bill.implementation.ts");
    assert.equal(files.length, 9);
    for (const file of files) {
      const path = join(folder, file);
      const text = readFileSync(path, "utf8");
      rmSync(path);
      const { stdout } = everyCommand(folder);
      assert.equal(stdout, `${path} error: breaks ${RULE}generated-files-present\n  Must have the files that generate code writes beside the contract\n  fix: Run urn-smith generate code --out ${folder} ${folder}\n`, file);
      runFix(stdout);
      assert.equal(readFileSync(path, "utf8"), text, file);
    }
  });
});
