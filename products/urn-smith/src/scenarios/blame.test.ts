import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stringify } from "yaml";
import { GENERATED, generateAll, run } from "../shell/tally.ts";
import { callsIn, helpersFirst, type Report } from "./blame.ts";

const SOURCE = `import { type RepairsImplementation, labourCost, pricePart, totalCost } from "./repairs.generated.ts";
import { other } from "./other.ts";
const doubled = (part) => pricePart(part).multiply(TWO);
const wrapped = (part) => doubled(part);
export const implementation: RepairsImplementation = {
  pricePart: ({ price }) => price,
  labourCost: ({ hours }) => hours,
  totalCost: (repair) => wrapped(repair.part).add(labourCost(repair)),
  finishRepair: { refused: undefined, done: (repair) => ({ ...repair, cost: totalCost(repair) }) },
  alone: ({ pricePart }) => other(pricePart),
};
`;

const report = (fails: string[], runs = fails): Report => ({ fails, runs, lines: [`${runs[0] ?? ""}.feature:3 error: breaks a rule`, "  Must pass", `  fix: Change ${runs[0] ?? ""}`, "  gave: 1"] });
const firstLines = (lines: string[]): string[] => lines.filter((line) => !line.startsWith("  "));
const fixes = (lines: string[]): string[] => lines.filter((line) => line.startsWith("  fix: "));

test("the calls of an operation hold each generated function that it reaches, also through helpers and other operations", () => {
  const calls = callsIn(SOURCE);
  assert.deepEqual([...(calls.get("totalCost") ?? [])].toSorted(), ["labourCost", "pricePart"]);
  assert.deepEqual([...(calls.get("finishRepair") ?? [])].toSorted(), ["labourCost", "pricePart", "totalCost"]);
  assert.deepEqual([...(calls.get("pricePart") ?? [])], []);
});

test("the problems of a helper come first, and each caller is told to fix the helper", () => {
  const lines = helpersFirst([report(["finishRepair"]), report(["totalCost"]), report(["pricePart"])], callsIn(SOURCE));
  assert.deepEqual(firstLines(lines).map((line) => line.split(".")[0]), ["pricePart", "finishRepair", "totalCost"]);
  assert.deepEqual(fixes(lines), [
    "  fix: Change pricePart",
    "  fix: Fix pricePart first, because finishRepair uses it and a scenario of pricePart fails too. Then run the command again",
    "  fix: Fix pricePart first, because totalCost uses it and a scenario of pricePart fails too. Then run the command again",
  ]);
  assert.equal(lines.length, 12);
});

test("a caller keeps its own fix when no scenario of the helper fails, or only one that does not fit its type", () => {
  const caller = report(["finishRepair"]);
  assert.deepEqual(helpersFirst([caller], callsIn(SOURCE)), caller.lines);
  const misfit = report([], ["pricePart"]);
  assert.deepEqual(helpersFirst([caller, misfit], callsIn(SOURCE)), [...caller.lines, ...misfit.lines]);
});

test("two operations that call each other keep their own fixes, because neither can come first", () => {
  const calls = new Map([["ping", new Set(["pong"])], ["pong", new Set(["ping"])]]);
  const both = [report(["ping"]), report(["pong"])];
  assert.deepEqual(helpersFirst(both, calls), both.flatMap(({ lines }) => lines));
});

const URN = "urn:acme:repairs";
const TOLD = { description: "A part of a repair", intent: "Gives the test a part", "type-parameters": "none", rules: "none" };
const operation = { ...TOLD, input: `${URN}:definition:part`, outputs: [{ result: { value: "string", rules: "none", when: "always" } }] };
const CONTRACT = {
  contract: { namespace: "acme", domain: "repairs", version: "1.0.0", description: "Repairs", intent: "Gives the test a domain" },
  uses: "none",
  definitions: { part: { ...TOLD, type: "string" } },
  rules: "none",
  operations: { "finish-repair": operation, "part-name": operation },
};
const CODE = `import { partName, type RepairsImplementation } from "./repairs.generated.ts";
const named = (part: string): string => \`\${partName(part)}!\`;
export const implementation: RepairsImplementation = { finishRepair: named, partName: (part) => part.toUpperCase() };
`;

test("test scenarios prints the problems of a wrong helper before those of its caller, and loses none", () => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "repairs-"));
  try {
    writeFileSync(join(folder, "repairs.contract.yaml"), stringify(CONTRACT, { aliasDuplicateObjects: false }));
    writeFileSync(join(folder, "repairs.implementation.ts"), CODE);
    mkdirSync(join(folder, "repairs.features"));
    for (const [name, expected] of [["finish-repair", "a!"], ["part-name", "a"]] as const) {
      writeFileSync(join(folder, "repairs.features", `${name}.feature`), `Feature: ${name}\n\n  Scenario: a part\n    When I run "${URN}:operation:${name}" with:\n      """\n      a\n      """\n    Then the output is "result":\n      """\n      ${expected}\n      """\n`);
    }
    assert.equal(generateAll(folder, folder).status, 0);
    const { status, stdout } = run("test", "scenarios", folder);
    assert.equal(status, 1, stdout);
    const at = (name: string): string => `${join(folder, "repairs.features", name)}.feature:3 error: breaks urn:urn-smith:scenario-checking:rule:passing-scenario`;
    const MESSAGE = "  Must give the output and the value that the scenario expects";
    assert.deepEqual(stdout.trimEnd().split("\n"), [
      at("part-name"),
      MESSAGE,
      "  fix: Change partName in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise",
      '  gave: "A"',
      '  expected: "a"',
      at("finish-repair"),
      MESSAGE,
      "  fix: Fix partName first, because finishRepair uses it and a scenario of partName fails too. Then run the command again",
      '  gave: "A!"',
      '  expected: "a!"',
    ]);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
