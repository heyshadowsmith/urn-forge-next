import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { stringify } from "yaml";
import { everyCommand, generateAll, GENERATED, run } from "../shell/tally.ts";

const URN = "urn:acme:inputs";
const CORE = "urn:urn-smith:core";
const RULE = "urn:urn-smith:scenario-checking:rule:";
const D = (name: string): string => `${URN}:definition:${name}`;
const O = (name: string): string => `${URN}:operation:${name}`;
const about = { description: "A part of the inputs", intent: "Gives the test a part" };
const core = (name: string, given: unknown) => ({ [`${CORE}:rule:${name}`]: given });
const scalar = (type: string, ...rules: unknown[]) => ({ ...about, type, "type-parameters": "none", rules: rules.length === 0 ? "none" : rules });
const object = (properties: Record<string, unknown>, parameters: unknown = "none") => ({ ...about, type: "object", "type-parameters": parameters, properties, rules: [core("required-properties", { properties: Object.keys(properties) })] });
const result = (value: unknown, name = "result", when = "always") => ({ [name]: { value, rules: "none", when } });
const operation = (input: unknown, outputs: unknown[], parameters: unknown = "none") => ({ ...about, "type-parameters": parameters, input, outputs, rules: "none" });
const listOf = (type: string) => ({ [`${CORE}:definition:list-of`]: { t: type } });
const rule = (check: string) => ({ ...about, "applies-to": ["string"], check: O(check), "failure-message": "Must hold", fix: "Change the text", severity: "error" });
const patterned = (pattern: string) => core("matches-pattern", { pattern });
const format = (name: string) => core("standard-format", { format: name });

interface Case {
  input: string;
  output?: string;
  code: string;
  given: string;
  gives: string;
}

const BROKEN = 'throw new Error("broken")';
const failing = (input: string, test: string, given: string): Case => ({ input, code: `({ v }) => { if (${test}) ${BROKEN}; return Decimal.of("1"); }`, given, gives: "1" });

const MISSED: Record<string, Case> = {
  tip: { input: "decimal", output: "cents", code: '({ v }) => v.multiply(Decimal.of("0.15"))', given: "100", gives: "15" },
  share: { input: "share", output: "whole", code: '({ v }) => v.multiply(Decimal.of("100"))', given: "0.5", gives: "50" },
  far: failing("cents", 'v.compare(Decimal.of("100000")) > 0', "1"),
  "next-letters": { input: "lower", output: "lower", code: '({ v }) => [...v].map((c) => String.fromCodePoint((c.codePointAt(0) ?? 0) + 1)).join("")', given: "a", gives: "b" },
  tomorrow: { input: "day", output: "day", code: '({ v }) => `${v.slice(0, 8)}${(Number(v.slice(8)) + 1).toString().padStart(2, "0")}`', given: "2000-01-05", gives: '"2000-01-06"' },
  pad: { input: "string", output: "five", code: '({ v }) => v.slice(0, 5).padEnd(5, ".")', given: "ab", gives: "ab..." },
  wordy: failing("string", "v.length > 20", "a"),
  january: failing("january", 'v !== "2026-01-15"', "2026-01-15"),
  afternoon: failing("afternoon", 'v !== "13:00:00Z"', '"13:00:00Z"'),
  mail: failing("mail", 'v !== "a@b.co"', "a@b.co"),
  leap: failing("leap", 'v !== "2024-01-01"', "2024-01-01"),
  site: failing("site", 'v !== "https://example.org/a"', "https://example.org/a"),
  items: failing("numbers", "v.length > 3", "[1]"),
  bracket: failing("twig", 'v.includes("[")', "A"),
};

const UNIFORM: Record<string, unknown> = Object.fromEntries(Object.entries(MISSED).map(([name, { input }]) => [`${name}-input`, object({ v: input === "numbers" ? listOf("decimal") : ["decimal", "string"].includes(input) ? input : D(input) })]));

const CONTRACT = {
  contract: { namespace: "acme", domain: "inputs", version: "1.0.0", ...about },
  uses: { [CORE]: "0.1.0" },
  definitions: {
    cents: scalar("decimal", core("at-most-fraction-digits", { digits: 2 })),
    whole: scalar("decimal", core("at-most-fraction-digits", { digits: 0 })),
    share: scalar("decimal", core("at-least-bound", { bound: 0 }), core("at-most-bound", { bound: 1 })),
    price: scalar("decimal", core("at-least-bound", { bound: 0 })),
    lower: scalar("string", patterned("[a-z]+")),
    day: scalar("string", format("date")),
    five: scalar("string", patterned(".{5}")),
    january: scalar("string", format("date"), patterned("2026-01-.*")),
    afternoon: scalar("string", format("time"), patterned("1[3-9]:.*")),
    mail: scalar("string", format("email"), core("at-most-characters", { count: 6 })),
    leap: scalar("string", format("date"), core("one-of-choices", { choices: ["2024-01-01", "2024-02-29"] })),
    site: scalar("string", format("uri"), patterned("https://example.org/.+")),
    twig: scalar("string", patterned("[A-Z\\[\\]]*"), { [`${URN}:rule:balanced`]: "none" }),
    secret: scalar("string", { [`${URN}:rule:known`]: "none" }),
    "text-input": object({ value: "string" }),
    "order-input": object({ code: "string", price: D("price") }),
    "list-input": object({ list: listOf("t") }, { t: "any" }),
    "secret-input": object({ v: D("secret") }),
    letter: scalar("string", { [`${URN}:rule:early`]: "none" }),
    "letter-input": object({ v: D("letter") }),
    "flag-input": object({ v: "boolean" }),
    ...UNIFORM,
  },
  rules: { balanced: rule("balanced-check"), known: rule("known-check"), early: rule("early-check") },
  operations: {
    "balanced-check": operation(D("text-input"), [result("boolean")]),
    "known-check": operation(D("text-input"), [result("boolean")]),
    "early-check": operation(D("text-input"), [result("boolean")]),
    "is-member": operation(D("order-input"), [result("boolean")]),
    pay: operation(D("order-input"), [result(D("price"), "member", O("is-member")), result(D("price"), "full", "otherwise")]),
    "count-any": operation({ [D("list-input")]: { t: "t" } }, [result("decimal")], { t: "any" }),
    open: operation(D("secret-input"), [result("decimal")]),
    spell: operation(D("letter-input"), [result("decimal")]),
    flag: operation(D("flag-input"), [result("decimal")]),
    ...Object.fromEntries(Object.entries(MISSED).map(([name, { output }]) => [name, operation(D(`${name}-input`), [result(output === undefined ? "decimal" : D(output))])])),
  },
};

const camel = (name: string): string => name.replace(/-(.)/gu, (_match, letter: string) => letter.toUpperCase());

const IMPLEMENTATION = `import type { InputsImplementation } from "./inputs.generated.ts";
import { Decimal } from "./runtime.ts";

const balanced = (text: string): boolean => {
  let depth = 0;
  for (const c of text) {
    depth += c === "[" ? 1 : c === "]" ? -1 : 0;
    if (depth < 0) return false;
  }
  return depth === 0;
};

export const implementation: InputsImplementation = {
  balancedCheck: ({ value }) => balanced(value),
  knownCheck: ({ value }) => value === "sesame" || value === "a",
  earlyCheck: ({ value }) => value.length === 1 && "abcdefghijkl".includes(value),
  isMember: ({ code }) => code === "VIP",
  pay: { member: ({ price }) => price.add(Decimal.of("-30")), full: ({ price }) => price },
  countAny: ({ list }) => { if (list.length === 0) ${BROKEN}; return Decimal.of(String(list.length)); },
  open: () => Decimal.of("1"),
  spell: () => Decimal.of("1"),
  flag: () => Decimal.of("1"),
${Object.entries(MISSED)
  .map(([name, { code }]) => `  ${camel(name)}: ${code},`)
  .join("\n")}
};
`;

const doc = (text: string): string => `\n      """\n${text.split("\n").map((line) => `      ${line}`).join("\n")}\n      """`;
const scenario = (name: string, input: string, gives: string, output = "result"): string => `\n  Scenario: ${name} of ${input.replaceAll("\n", " ")}\n    When I run "${O(name)}" with:${doc(input)}\n    Then the output is "${output}":${doc(gives)}\n`;
const refused = (definition: string, value: string, name: string): string => `\n  Scenario: ${value} is refused\n    When I check a "${D(definition)}" with:${doc(value)}\n    Then the value is refused by "${URN}:rule:${name}"\n`;

const FEATURES: Record<string, string> = {
  "balanced-check": `${scenario("balanced-check", 'value: "[A]"', "true")}${scenario("balanced-check", 'value: "["', "false")}${refused("twig", '"["', "balanced")}`,
  "known-check": `${scenario("known-check", "value: sesame", "true")}${scenario("known-check", "value: a", "true")}${scenario("known-check", "value: b", "false")}${refused("secret", "b", "known")}`,
  "early-check": `${scenario("early-check", "value: a", "true")}${scenario("early-check", "value: m", "false")}${scenario("early-check", "value: ab", "false")}${refused("letter", "m", "early")}`,
  "is-member": `${scenario("is-member", "code: VIP\nprice: 40", "true")}${scenario("is-member", "code: a\nprice: 40", "false")}`,
  pay: `${scenario("pay", "code: VIP\nprice: 40", "10", "member")}${scenario("pay", "code: a\nprice: 40", "40", "full")}`,
  "count-any": scenario("count-any", "list: [1]", "1"),
  open: scenario("open", "v: sesame", "1"),
  spell: [..."abcdefghijkl"].map((letter) => scenario("spell", `v: ${letter}`, "1")).join(""),
  flag: scenario("flag", "v: true", "1"),
  ...Object.fromEntries(Object.entries(MISSED).map(([name, { given, gives }]) => [name, scenario(name, `v: ${given}`, gives)])),
};

const written = (contract: unknown, implementation: string, features: Record<string, string>): string => {
  mkdirSync(GENERATED, { recursive: true });
  const made = mkdtempSync(join(GENERATED, "inputs-"));
  mkdirSync(join(made, "inputs.features"));
  writeFileSync(join(made, "inputs.contract.yaml"), stringify(contract));
  writeFileSync(join(made, "inputs.implementation.ts"), implementation);
  for (const [name, text] of Object.entries(features)) writeFileSync(join(made, "inputs.features", `${name}.feature`), `Feature: ${name}\n${text}`);
  const built = generateAll(made, made);
  assert.equal(built.status, 0, built.stdout + built.stderr);
  return made;
};

let folder = "";
let output = "";

before(() => {
  folder = written(CONTRACT, IMPLEMENTATION, FEATURES);
  output = everyCommand(folder).stdout;
});

after(() => rmSync(folder, { recursive: true, force: true }));

const problemsAt = (name: string): string[] => {
  const lines = output.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`${join(folder, "inputs.contract.yaml")}#/operations/${name} `));
  return at < 0 ? [] : [lines[at]?.split(RULE)[1] ?? "", ...lines.slice(at + 1).slice(0, lines.slice(at + 1).findIndex((line) => !line.startsWith("  ")))];
};

for (const name of [...Object.keys(MISSED), "count-any"]) {
  test(`the property run finds the input that breaks ${name}`, () => {
    assert.equal(problemsAt(name)[0], "generated-inputs-pass", output);
  });
}

test("the property run changes the inputs of the scenarios, so it reaches an output that a guard picks for one text", () => {
  assert.equal(problemsAt("pay")[0], "generated-inputs-pass", output);
  assert.match(problemsAt("pay")[4] ?? "", /^ {2}input: \{ code: "VIP", price: (?:[0-9]|[12][0-9])(?:\.\d+)? \}$/u);
});

test("an operation whose rules refuse nearly each input gets a warning with the number of its inputs", () => {
  assert.deepEqual(problemsAt("open"), ["enough-generated-inputs", "  Must run on at least 20 different inputs", "  fix: Add 18 more scenarios with different inputs, because the rules of the contract refuse most inputs that the generator makes", "  inputs: 2", `  refused by: ${URN}:rule:known`]);
  assert.match(output, /#\/operations\/open warning: /u);
});

test("the warning about too few inputs names the rule that refused most of them", () => {
  assert.match(output, new RegExp(`#/operations/open warning: .+\\n.+\\n.+\\n {2}inputs: 2\\n {2}refused by: ${URN}:rule:known\\n`, "u"));
});

test("an operation that runs on 12 different inputs still gets the warning, because it needs 20", () => {
  assert.deepEqual([problemsAt("spell")[0], ...problemsAt("spell").slice(2, 4)], ["enough-generated-inputs", "  fix: Add 8 more scenarios with different inputs that keep early, because it refused each input that the generator made. When early is about what an operation works out, put it on that output, in place of the definition", "  inputs: 12"]);
});

test("an operation whose input type has only a few values gets no warning", () => {
  assert.deepEqual(problemsAt("flag"), []);
});

const FEW = {
  ...CONTRACT,
  definitions: {
    zone: scalar("string", core("one-of-choices", { choices: ["near", "middle", "far"] })),
    grade: scalar("decimal", core("at-least-bound", { bound: 1 }), core("at-most-bound", { bound: 3 }), core("at-most-fraction-digits", { digits: 0 })),
    "zone-input": object({ zone: D("zone") }),
    "grade-input": { ...object({ grade: D("grade"), late: "boolean" }), rules: [core("required-properties", { properties: ["grade"] })] },
    parts: { ...object({ first: "decimal", second: "decimal", total: "decimal" }), rules: [core("required-properties", { properties: ["first", "second", "total"] }), { [`${URN}:rule:adds-up`]: "none" }] },
    "parts-value": object({ value: D("parts") }),
    day: scalar("string", format("date")),
    "day-input": object({ day: D("day") }),
    "near-day": scalar("string", format("date"), patterned("20[0-9]{2}-[0-9]{2}-[0-9]{2}")),
    "near-day-input": object({ day: D("near-day") }),
  },
  rules: { "adds-up": { ...rule("adds-up-check"), "applies-to": ["object"] } },
  operations: {
    "zone-price": operation(D("zone-input"), [result("decimal")]),
    "grade-price": operation(D("grade-input"), [result("decimal")]),
    "adds-up-check": operation(D("parts-value"), [result("boolean")]),
    settle: operation(D("parts"), [result("decimal")]),
    "day-after": operation(D("day-input"), [result(D("day"))]),
    "near-day-after": operation(D("near-day-input"), [result(D("day"))]),
  },
};

const FEW_CODE = `import { addDays } from "./core.generated.ts";
import type { InputsImplementation } from "./inputs.generated.ts";
import { Decimal } from "./runtime.ts";

export const implementation: InputsImplementation = {
  zonePrice: ({ zone }) => Decimal.of(zone === "far" ? "2" : "1"),
  gradePrice: ({ grade }) => grade,
  addsUpCheck: ({ value }) => value.first.add(value.second).compare(value.total) === 0,
  settle: ({ total }) => total,
  dayAfter: ({ day }) => addDays({ date: day, days: Decimal.of("1") }),
  nearDayAfter: ({ day }) => addDays({ date: day, days: Decimal.of("1") }),
};
`;

test("test inputs leaves an operation alone that ran on each possible input, or whose check can only give true, and tries the first and the last day", () => {
  const few = written(FEW, FEW_CODE, {});
  try {
    const problems = run("test", "inputs", few).stdout.split("\n");
    const at = (name: string): string[] => {
      const from = problems.findIndex((line) => line.includes(`#/operations/${name} `));
      return from < 0 ? [] : problems.slice(from + 1, from + 5);
    };
    assert.deepEqual(["zone-price", "grade-price", "adds-up-check", "near-day-after"].map(at), [[], [], [], []], problems.join("\n"));
    assert.match(at("settle")[1] ?? "", /^ {2}fix: Add \d+ more scenarios with different inputs, /u);
    assert.deepEqual(at("day-after"), [
      "  Must give an output for each generated input, and not throw",
      '  fix: Limit the years of the date in the contract with matches-pattern, such as pattern: "20[0-9]{2}-[0-9]{2}-[0-9]{2}". When the operation gives the new date back, give that date a definition with more years, and let the first one narrow it. When the new date can come in again, as when a loan is extended two times, also add a rule on the input that keeps it close to another date',
      `  cause: ${CORE}:operation:add-days: 9999-12-31 and 1 days give a date outside the years 0001 to 9999`,
      '  input: { day: "9999-12-31" }',
    ]);
    writeFileSync(join(few, "inputs.implementation.ts"), FEW_CODE.replace('gradePrice: ({ grade }) => grade', 'gradePrice: ({ grade, late }) => { if (late === false && grade.toString() === "2") throw new Error("broken"); return grade; }'));
    assert.match(run("test", "inputs", few).stdout, /#\/operations\/grade-price error(?:.*\n)+? {2}input: \{ grade: 2, late: false \}/u);
  } finally {
    rmSync(few, { recursive: true, force: true });
  }
});

test("a warning about too few inputs fails test inputs only with --strict", () => {
  const { "text-input": text, "secret-input": input, secret } = CONTRACT.definitions;
  const { "known-check": check, open } = CONTRACT.operations as Record<string, unknown>;
  const contract = { ...CONTRACT, definitions: { "text-input": text, "secret-input": input, secret }, rules: { known: CONTRACT.rules.known }, operations: { "known-check": check, open } };
  const implementation = `import type { InputsImplementation } from "./inputs.generated.ts";
import { Decimal } from "./runtime.ts";

export const implementation: InputsImplementation = {
  knownCheck: ({ value }) => value === "sesame" || value === "a",
  open: () => Decimal.of("1"),
};
`;
  const thin = written(contract, implementation, { "known-check": FEATURES["known-check"] ?? "", open: FEATURES["open"] ?? "" });
  try {
    const usual = run("test", "inputs", thin);
    const strict = run("test", "inputs", "--strict", thin);
    assert.deepEqual([usual.status, strict.status], [0, 1], usual.stdout + usual.stderr + strict.stderr);
    assert.match(usual.stdout, /#\/operations\/open warning: breaks urn:urn-smith:scenario-checking:rule:enough-generated-inputs\n/u);
    assert.equal(usual.stdout, strict.stdout);
    writeFileSync(join(thin, "inputs.implementation.ts"), implementation.replace(' || value === "a"', ""));
    const none = run("test", "inputs", thin).stdout;
    assert.ok(none.includes("\n  fix: Add 19 more scenarios with different inputs that keep known, because it refused each input that the generator made. When known is about what an operation works out, put it on that output, in place of the definition\n  inputs: 1\n  refused by: "), none);
  } finally {
    rmSync(thin, { recursive: true, force: true });
  }
});
