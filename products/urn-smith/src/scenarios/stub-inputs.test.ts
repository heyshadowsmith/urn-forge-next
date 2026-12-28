import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { parse, stringify } from "yaml";
import { checkScenarios, everyCommand, generateAll, GENERATED } from "../shell/tally.ts";

const URN = "urn:acme:samples";
const CORE = "urn:urn-smith:core";
const D = (name: string): string => `${URN}:definition:${name}`;
const about = { description: "A part of the samples", intent: "Gives the test a part" };
const decimal = (rule: string, bound: string) => ({ ...about, type: "decimal", "type-parameters": "none", rules: [{ [`${CORE}:rule:${rule}`]: { bound: `BOUND ${bound}` } }] });
const object = (properties: Record<string, unknown>, parameters: unknown = "none", rules: unknown[] = []) => ({ ...about, type: "object", "type-parameters": parameters, properties, rules: [{ [`${CORE}:rule:required-properties`]: { properties: Object.keys(properties) } }, ...rules] });
const result = (value: unknown, name = "result", when = "always") => ({ [name]: { value, rules: "none", when } });
const operation = (input: unknown, outputs: unknown[], parameters: unknown = "none", rules: unknown = "none") => ({ ...about, "type-parameters": parameters, input, outputs, rules });
const listOf = (type: string) => ({ [`${CORE}:definition:list-of`]: { t: type } });
const rule = (check: string, kind: string) => ({ ...about, "applies-to": [kind], check: `${URN}:operation:${check}`, "failure-message": "Must hold", fix: "Change the value", severity: "error" });

const CONTRACT = {
  contract: { namespace: "acme", domain: "samples", version: "1.0.0", ...about },
  uses: { [CORE]: "0.1.0" },
  definitions: {
    fine: decimal("at-least-bound", "0.1000000000000000000001"),
    large: decimal("at-least-bound", "123456789012345678901234567890"),
    small: decimal("more-than-bound", "0.0000001"),
    exact: object({ fine: D("fine"), large: D("large"), small: D("small") }),
    last: object({ list: listOf("t"), fallback: "t" }, { t: "any" }),
    circle: object({ radius: "decimal" }),
    square: object({ side: "decimal", name: "string" }),
    shape: { ...about, type: "union", "type-parameters": "none", variants: { circle: D("circle"), square: D("square") }, rules: "none" },
    drawing: object({ shape: D("shape"), scale: D("fine") }),
    paid: object({ amount: "decimal" }, "none", [{ [`${URN}:rule:settled`]: "none" }]),
    "paid-input": object({ value: D("paid") }),
    bill: object({ amount: "decimal" }),
    sealed: object({ amount: "decimal" }, "none", [{ [`${URN}:rule:open`]: "none" }]),
    "sealed-value": object({ value: D("sealed") }),
    "bill-input": object({ input: D("bill") }),
    row: { ...about, type: "array", "type-parameters": { t: "any" }, items: "t", rules: [{ [`${URN}:rule:short`]: "none" }] },
    "row-input": object({ value: listOf("t") }, { t: "any" }),
    rows: object({ row: { [D("row")]: { t: "t" } } }, { t: "any" }),
  },
  rules: { settled: rule("settled-check", "object"), short: rule("short-check", "array"), due: rule("due-check", "operation"), open: rule("open-check", "object") },
  operations: {
    "settled-check": operation(D("paid-input"), [result("boolean")]),
    "short-check": operation({ [D("row-input")]: { t: "t" } }, [result("boolean")], { t: "any" }),
    "due-check": operation(D("bill-input"), [result("boolean")]),
    "open-check": operation(D("sealed-value"), [result("boolean")]),
    unseal: operation(D("sealed"), [result("decimal")]),
    pay: operation(D("bill"), [result("decimal")], "none", [{ [`${URN}:rule:due`]: "none" }]),
    total: operation(D("exact"), [result("decimal")]),
    "last-or": operation({ [D("last")]: { t: "t" } }, [result("t")], { t: "any" }),
    "last-text": operation({ [D("last")]: { t: "t" } }, [result("t")], { t: ["string", "boolean"] }),
    "last-list": operation({ [D("last")]: { t: "t" } }, [result("t")], { t: ["array"] }),
    "last-map": operation({ [D("last")]: { t: "t" } }, [result("t")], { t: ["map"] }),
    "last-object": operation({ [D("last")]: { t: "t" } }, [result("t")], { t: ["object"] }),
    "is-large": operation(D("drawing"), [result("boolean")]),
    label: operation(D("drawing"), [result("string", "large", `${URN}:operation:is-large`), result("string", "other", "otherwise")]),
    refund: operation(D("paid"), [result("decimal")]),
    "first-of": operation({ [D("rows")]: { t: "t" } }, [result("t")], { t: "any" }),
  },
};

const IMPLEMENTED = `import type { SamplesImplementation } from "./samples.generated.ts";
import { Decimal } from "./runtime.ts";
const missing = (): never => { throw new Error("not used"); };
export const implementation: SamplesImplementation = {
  settledCheck: ({ value }) => value.amount.compare(Decimal.of("0")) !== 0,
  shortCheck: ({ value }) => value.length < 3,
  dueCheck: ({ input }) => input.amount.compare(Decimal.of("0")) !== 0,
  openCheck: () => false,
  unseal: missing,
  pay: missing,
  total: ({ fine }) => (fine.toString() === "0.1000000000000000000001" ? fine : missing()), lastOr: missing, lastText: missing, lastList: missing, lastMap: missing, lastObject: missing, isLarge: missing, label: { large: missing, other: missing }, refund: missing, firstOf: missing,
};
`;

let fresh = "";
let written = "";

const built = (implementation?: string): string => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "samples-"));
  writeFileSync(join(folder, "samples.contract.yaml"), stringify(CONTRACT).replace(/BOUND (\S+)/gu, "$1"));
  if (implementation !== undefined) writeFileSync(join(folder, "samples.implementation.ts"), implementation);
  const result = generateAll(folder, folder);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return folder;
};

before(() => {
  fresh = built();
  written = built(IMPLEMENTED);
});

after(() => {
  for (const folder of [fresh, written]) rmSync(folder, { recursive: true, force: true });
});

const stub = (folder: string, name: string): string => readFileSync(join(folder, "samples.features", `${name}.feature`), "utf8");

const givenIn = (text: string): string[] => [...text.matchAll(/ with:\n {6}"""\n((?: {6}(?!""").*\n)*) {6}"""/gu)].map((match) => (match[1] ?? "").replace(/^ {6}/gmu, "").trimEnd());

const examplesIn = (text: string): string[] => text.split("\n").filter((line) => line.startsWith("  Example") || line.startsWith("  The build"));

test("a stub writes each decimal of its input with its exact digits and no exponent", () => {
  assert.deepEqual(givenIn(stub(fresh, "total")), ["fine: 0.1000000000000000000001\nlarge: 123456789012345678901234567890\nsmall: 0.0000002"]);
  assert.deepEqual(checkScenarios(fresh).stdout.split("\n").filter((line) => line.includes("total.feature")).map((line) => line.split(":").at(-1)), ["filled-scenario"]);
});

test("the stub of a generic operation gives each type parameter the first kind that has a sample", () => {
  assert.deepEqual(givenIn(stub(fresh, "last-or")), ["list: []\nfallback: 0"]);
  assert.deepEqual(givenIn(stub(fresh, "last-text")), ["list: []\nfallback: a"]);
  assert.deepEqual(givenIn(stub(fresh, "last-list")), ["list: []\nfallback: []"]);
  assert.deepEqual(givenIn(stub(fresh, "last-map")), ["list: []\nfallback: {}"]);
  assert.deepEqual([givenIn(stub(fresh, "last-object")), examplesIn(stub(fresh, "last-object"))], [[""], ["  The build found no input, because it could make no value of the input type"]]);
});

test("a stub with two or more outputs shows one valid input on one line, and leaves the input of each scenario as a hole", () => {
  for (const name of ["label", "is-large"]) {
    assert.deepEqual(givenIn(stub(fresh, name)), ["", ""]);
    assert.deepEqual(examplesIn(stub(fresh, name)), ["  Example input: { shape: { kind: \"circle\", radius: 0 }, scale: 0.1000000000000000000001 }"]);
  }
  assert.deepEqual(parse((examplesIn(stub(fresh, "label"))[0] ?? "").replace("  Example input: ", "")), { shape: { kind: "circle", radius: 0 }, scale: 0.1 });
});

test("a stub whose input needs a check that is not written yet shows an example, and names the rule that it may break", () => {
  assert.deepEqual([givenIn(stub(fresh, "refund")), examplesIn(stub(fresh, "refund"))], [[""], ["  Example input: { amount: 0 }", `  The build did not check this rule, because its check is not written yet: ${URN}:rule:settled`]]);
  assert.deepEqual([givenIn(stub(fresh, "pay")), examplesIn(stub(fresh, "pay"))], [[""], ["  Example input: { amount: 0 }", `  The build did not check this rule, because its check is not written yet: ${URN}:rule:due`]]);
  assert.deepEqual([givenIn(stub(fresh, "first-of")), examplesIn(stub(fresh, "first-of"))], [[""], ["  Example input: { row: [] }", `  The build did not check this rule, because its check is not written yet: ${URN}:rule:short`]]);
});

test("once the check of a rule is written, a new stub gives an input that keeps the rule, also inside a generic definition", () => {
  assert.deepEqual([givenIn(stub(written, "refund")), examplesIn(stub(written, "refund"))], [["amount: 1"], []]);
  assert.deepEqual([givenIn(stub(written, "pay")), givenIn(stub(written, "due-check"))], [["amount: 1"], ["amount: 0"]]);
  assert.match(stub(written, "due-check"), /Then the input is refused by "urn:acme:samples:rule:due"/u);
  assert.deepEqual([givenIn(stub(written, "first-of")), examplesIn(stub(written, "first-of"))], [["row: []"], []]);
});

const NO_REFUSED = "  The build found no value that this rule refuses, because ";

test("a stub with no input says why the build found none", () => {
  assert.deepEqual([givenIn(stub(written, "unseal")), examplesIn(stub(written, "unseal"))], [[""], ["  The build found no input, because each value that it made breaks a rule, such as:"]]);
  assert.ok(stub(written, "unseal").includes(`such as:\n  ${URN}:rule:open\n`));
});

test("the stub of a rule says when the build found no value that the rule refuses", () => {
  assert.deepEqual([givenIn(stub(fresh, "settled-check")), examplesIn(stub(fresh, "settled-check"))], [[""], [`${NO_REFUSED}its check settled-check is not written yet. Write it, delete this file and run generate scenario-stubs again`]]);
  assert.deepEqual([givenIn(stub(written, "settled-check")), examplesIn(stub(written, "settled-check"))], [["amount: 0"], []]);
});

test("the stub of a rule whose check takes each value says so, and does not say that the check is not written", () => {
  const lenient = built(IMPLEMENTED.replace(/settledCheck: .*/u, "settledCheck: () => true,").replace(/dueCheck: .*/u, "dueCheck: () => true,"));
  after(() => rmSync(lenient, { recursive: true, force: true }));
  assert.deepEqual(examplesIn(stub(lenient, "settled-check")), [`${NO_REFUSED}its check gives true for each value that the build made. Write a value that breaks the rule`]);
  assert.deepEqual(examplesIn(stub(lenient, "due-check")), [`${NO_REFUSED}its check gives true for each input that the build made. Write an input that breaks the rule`]);
  assert.deepEqual(examplesIn(stub(fresh, "due-check")), [`${NO_REFUSED}its check due-check is not written yet. Write it, delete this file and run generate scenario-stubs again`]);
});

test("the problem of a generated input shows each decimal with its exact digits", () => {
  const path = join(written, "samples.features", "total.feature");
  writeFileSync(path, readFileSync(path, "utf8").replace('"result":\n      """\n', '"result":\n      """\n      0.1000000000000000000001\n'));
  const lines = everyCommand(written).stdout.split("\n");
  const at = lines.findIndex((line) => line.includes("#/operations/total error: breaks urn:urn-smith:scenario-checking:rule:generated-inputs-pass"));
  assert.match(lines[at + 4] ?? "", /^ {2}input: \{ fine: 0\.1\d{20,}, large: \d{30,}, small: 0\.0000\d+ \}$/u);
});
