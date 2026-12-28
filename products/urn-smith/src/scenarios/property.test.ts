import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { everyCommand, run, scenario, tallyImplementation, withFilledTally } from "../shell/tally.ts";

const RULE = "urn:urn-smith:scenario-checking:rule:";
const DOUBLES = `${scenario("double", "0", "result", "0")}${scenario("double", "2", "result", "4")}`;
const IMPORT = 'import { Decimal } from "./runtime.ts";\n';

const withTally = (double: string, check: (folder: string) => void): void => withFilledTally(tallyImplementation(IMPORT, double), DOUBLES, check);

test("an implementation that passes its scenarios and keeps its output rules for each generated input passes the property run", () => {
  withTally("(input) => input.n.add(input.n)", (folder) => {
    const result = everyCommand(folder);
    assert.equal(result.stdout, "");
    assert.equal(result.status, 0);
  });
});

test("the property run finds an input past the edges of the input type, and gives the same input on each run", () => {
  withTally('(input) => (input.n.compare(Decimal.of("50")) > 0 ? Decimal.of("0.5") : input.n.add(input.n))', (folder) => {
    const first = run("test", "inputs", folder);
    assert.equal(first.status, 1);
    const lines = first.stdout.split("\n");
    assert.equal(lines[0], `${join(folder, "tally.contract.yaml")}#/operations/double error: breaks ${RULE}generated-inputs-pass`);
    assert.equal(lines[1], "  Must give an output that passes its rules, and not throw, for each generated input");
    assert.equal(lines[2], "  fix: When the input below makes no sense, add a rule to the contract that refuses it. Otherwise add a scenario for it and fix the implementation");
    assert.equal(lines[3], "  cause: Must have at most 0 digits after the point");
    const input = parse((lines[4] ?? "").replace(/^ {2}input: /u, "")) as { n: number };
    assert.ok(input.n > 50 && input.n <= 99, lines[4]);
    assert.equal(lines.length, 6, first.stdout);
    assert.equal(run("test", "inputs", folder).stdout, first.stdout);
  });
});

test("an implementation that throws for a generated input fails the property run", () => {
  withTally('(input) => { if (input.n.compare(Decimal.of("0")) === 0 || input.n.compare(Decimal.of("2")) === 0) return input.n.add(input.n); throw new Error("broken"); }', (folder) => {
    const result = run("test", "inputs", folder);
    assert.match(result.stdout, new RegExp(`#/operations/double error: breaks ${RULE}generated-inputs-pass\\n {2}Must give an output for each generated input, and not throw\\n {2}fix: .+\\n {2}cause: broken\\n {2}input: \\{ n: 1 \\}\\n$`, "u"), result.stdout);
  });
});
