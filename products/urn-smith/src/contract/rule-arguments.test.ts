import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./check-set.ts";

const RULE = "urn:urn-smith:contract-checking:rule";
const CORE = "urn:urn-smith:core:rule";
const ALL = [{ [`${CORE}:required-properties`]: { properties: "none" } }];
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const definition = (name: string, type: unknown, rules: unknown[], extra: Record<string, unknown> = {}): string[] => [
  `  ${name}:`,
  `    description: The ${name} of the test`,
  "    intent: Gives the rules a place to apply",
  ...block({ type, "type-parameters": "none", ...extra }, 4),
  ...(rules.length === 0 ? ["    rules: none"] : ["    rules:", ...block(rules, 6)]),
];

const contract = (definitions: string[], rules: string[] = [], operations: string[] = []): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "uses:",
    "  urn:urn-smith:core: 0.1.0",
    "definitions:",
    ...definitions,
    ...(rules.length === 0 ? ["rules: none"] : ["rules:", ...rules]),
    ...(operations.length === 0 ? ["operations: none"] : ["operations:", ...operations]),
    "",
  ].join("\n");

const found = (text: string): string[] => checkContractFile("billing.contract.yaml", text).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

test("check contract refuses a choice that holds a name of every object, at the choice", () => {
  const choices = (...given: string[]): string => contract(definition("state", "string", [{ [`${CORE}:one-of-choices`]: { choices: given } }]));
  const at = (index: number): string => `/definitions/state/rules/0/${CORE}:one-of-choices/choices/${String(index)} ${RULE}:free-key: Must not hold constructor, prototype or __proto__`;
  assert.deepEqual(found(choices("prototype", "open", "the constructor", "__proto__")), [at(0), at(2), at(3)]);
  assert.deepEqual(found(choices("proto", "Prototype")), []);
});

test("a pattern that is not an I-Regexp or has an anchor at an end is refused at the pattern", () => {
  const pattern = (text: string): string[] => found(contract(definition("code", "string", [{ [`${CORE}:matches-pattern`]: { pattern: text } }])));
  const refused = `/definitions/code/rules/0/${CORE}:matches-pattern/pattern ${RULE}:i-regexp-pattern: Must be an I-Regexp (RFC 9485)`;
  for (const text of ["(", "(?=a)a", "a*?", "(?<n>a)", "\\s", "a{2001}", "^a$", "^a", "a$", "$"]) {
    const lines = pattern(text);
    assert.equal(lines.length, 1, text);
    assert.ok(lines[0]!.startsWith(refused), lines[0]);
  }
  for (const text of ["\\^a", "a[$]", "a^$a", "[^a]", "[a-z]+", ""]) assert.deepEqual(pattern(text), [], text);
});

test("a pattern that a rule of the contract itself takes is held to I-Regexp", () => {
  const rules = [
    "  matches-form:",
    "    description: The text has the form",
    "    intent: States the form of a text",
    "    applies-to:",
    "      - string",
    "    check: urn:acme:billing:operation:matches-form-check",
    "    failure-message: Must match {form}",
    "    fix: Write a text of the form {form}",
    "    severity: error",
  ];
  const operations = [
    "  matches-form-check:",
    "    description: True when the text has the form",
    "    intent: Checks the rule matches-form",
    "    type-parameters: none",
    "    input: urn:acme:billing:definition:form-check-input",
    "    outputs:",
    "      - result:",
    "          value: boolean",
    "          rules: none",
    "          when: always",
    "    rules: none",
  ];
  const uses = (form: string): string => contract([...definition("form-check-input", "object", ALL, { properties: { value: "string", form: "urn:urn-smith:core:definition:regex" } }), ...definition("code", "string", [{ "urn:acme:billing:rule:matches-form": { form } }])], rules, operations);
  assert.deepEqual(found(uses("[a-z]+")), []);
  assert.deepEqual(found(uses("(")).map((line) => line.split(": ")[0]), [`/definitions/code/rules/0/urn:acme:billing:rule:matches-form/form ${RULE}:i-regexp-pattern`]);
});

const amount = (...rules: unknown[]): string => contract(definition("amount", "decimal", rules));
const AT = "/definitions/amount/rules/0";

test("an argument that the rule does not take is refused at its path, with the message of rule-arguments", () => {
  assert.deepEqual(found(amount({ [`${CORE}:at-least-bound`]: { bound: 0, limit: 1 } })), [
    `${AT}/${CORE}:at-least-bound/limit ${RULE}:rule-arguments: Must not give limit, because the rule takes only bound`,
  ]);
});

test("a rule at a place that its applies-to does not list is refused at its path, with the message of applies-to", () => {
  assert.deepEqual(found(amount({ [`${CORE}:at-least-characters`]: { count: 1 } })), [
    `${AT}/${CORE}:at-least-characters ${RULE}:listed-place: Must be a rule for decimal, and this rule is for string`,
  ]);
});

const lab = (definitions: Record<string, unknown>, check: Record<string, unknown> = {}): string[] => {
  const about = { description: "A part of the lab", intent: "Gives the test a part" };
  const parts = Object.fromEntries(Object.entries(definitions).map(([name, given]) => [name, { ...about, "type-parameters": "none", rules: "none", ...(given as object) }]));
  const rules = { fits: { ...about, "applies-to": ["decimal"], check: "urn:acme:lab:operation:fits-check", "failure-message": "Must fit", fix: "Change the value", severity: "error" } };
  const operations = { "fits-check": { ...about, "type-parameters": "none", input: "urn:acme:lab:definition:fits-input", outputs: [{ result: { value: "boolean", rules: "none", when: "always" } }], rules: "none", ...check } };
  const text = stringify({ contract: { namespace: "acme", domain: "lab", version: "1.0.0", ...about }, uses: { "urn:urn-smith:core": "0.1.0" }, definitions: parts, rules: "fits-input" in definitions ? rules : "none", operations: "fits-input" in definitions ? operations : "none" });
  return checkContractFile("lab.contract.yaml", text).map(({ path, rule, message }) => `${path} ${rule.replace(`${RULE}:`, "")}: ${message}`);
};

test("an argument of a standard rule keeps the rules of its type, and each message gives a broken one", () => {
  const argument = (type: string, rule: string, name: string, value: number): string[] => lab({ v: { type, rules: [{ [`${CORE}:${rule}`]: { [name]: value } }] } });
  const refused = (rule: string, name: string, broken: string): string[] => [`/definitions/v/rules/0/${CORE}:${rule}/${name} rule-arguments: Must keep the rules of its type: ${broken}`];
  const whole = "Must have at most 0 digits after the point";
  assert.deepEqual(argument("string", "at-most-characters", "count", 2.5), refused("at-most-characters", "count", whole));
  assert.deepEqual(argument("string", "at-least-characters", "count", -2), refused("at-least-characters", "count", "Must be at least 0"));
  assert.deepEqual(argument("decimal", "at-most-fraction-digits", "digits", 1.5), refused("at-most-fraction-digits", "digits", whole));
  assert.deepEqual(argument("decimal", "at-most-fraction-digits", "digits", -1), refused("at-most-fraction-digits", "digits", "Must be at least 0"));
  for (const value of [0, -5]) assert.deepEqual(argument("decimal", "multiple-of-factor", "factor", value), refused("multiple-of-factor", "factor", "Must be more than 0"));
  assert.deepEqual(argument("decimal", "at-most-fraction-digits", "digits", -1.5), [...refused("at-most-fraction-digits", "digits", whole), ...refused("at-most-fraction-digits", "digits", "Must be at least 0")]);
  for (const [type, rule, name] of [["string", "at-most-characters", "count"], ["decimal", "at-most-fraction-digits", "digits"], ["decimal", "multiple-of-factor", "factor"]] as const) assert.deepEqual(argument(type, rule, name, 2), [], rule);
});

const CENTS = { type: "decimal", rules: [{ [`${CORE}:at-most-fraction-digits`]: { digits: 2 } }] };
const CODE = { type: "string", rules: [{ [`${CORE}:at-most-characters`]: { count: 2 } }] };
const limit = (type: unknown, value: unknown, more: Record<string, unknown> = {}, check: Record<string, unknown> = {}): string[] =>
  lab({ cents: CENTS, code: CODE, "fits-input": { type: "object", properties: { value: "decimal", limit: type }, rules: ALL }, v: { type: "decimal", rules: [{ "urn:acme:lab:rule:fits": { limit: value } }] }, ...more }, check);
const D = (name: string): string => `urn:acme:lab:definition:${name}`;
const at = (path: string, broken: string): string[] => [`/definitions/v/rules/0/urn:acme:lab:rule:fits/limit${path} rule-arguments: Must keep the rules of its type: ${broken}`];
const LONG = "Must have 2 or fewer characters";
const FINE = "Must have at most 2 digits after the point";

test("an argument of a rule of the contract keeps the standard rules of its type, also through a narrowing", () => {
  assert.deepEqual([limit(D("cents"), 1.505), limit(D("cents"), 1.5)], [at("", FINE), []]);
  assert.deepEqual([limit(D("code"), "TOO-LONG"), limit(D("code"), "none"), limit(D("code"), "OK")], [at("", LONG), at("", LONG), []]);
  const price = { price: { type: D("cents"), rules: [{ [`${CORE}:at-least-bound`]: { bound: 1 } }] } };
  assert.deepEqual([limit(D("price"), 1.505, price), limit(D("price"), 0.5, price), limit(D("price"), 1.5, price)], [at("", FINE), at("", "Must be at least 1"), []]);
});

test("each item, key, value and property inside an argument keeps the rules of its type", () => {
  const list = { list: { type: "array", items: D("code"), rules: [{ [`${CORE}:at-least-items`]: { count: 1 } }] } };
  assert.deepEqual([limit(D("list"), ["OK", "LONG"], list), limit(D("list"), "none", list), limit(D("list"), ["OK"], list)], [at("/1", LONG), at("", "Must have 1 or more items"), []]);
  const map = { rates: { type: "map", keys: D("code"), values: D("cents"), rules: [{ [`${CORE}:at-least-entries`]: { count: 1 } }] } };
  assert.deepEqual([limit(D("rates"), { long: 1 }, map), limit(D("rates"), { ok: 1.505 }, map), limit(D("rates"), "none", map), limit(D("rates"), { ok: 1 }, map)], [at("/long", LONG), at("/ok", FINE), at("", "Must have 1 or more entries"), []]);
  const box = { box: { type: "object", properties: { size: D("cents"), code: D("code") }, rules: ALL } };
  assert.deepEqual([limit(D("box"), { size: 1.505, code: "OK" }, box), limit(D("box"), { code: "LONG" }, box), limit(D("box"), { size: 1 }, box)], [at("/size", FINE), at("/code", LONG), []]);
});

test("an argument of a generic type keeps the rules of the type that fills the parameter", () => {
  const listOf = { "urn:urn-smith:core:definition:list-of": { t: D("code") } };
  assert.deepEqual([limit(listOf, ["OK", "LONG"]), limit(listOf, ["OK"])], [at("/1", LONG), []]);
  const inputs = { "any-input": { type: "object", "type-parameters": { t: "any" }, properties: { value: "decimal", limit: "t" }, rules: ALL } };
  assert.deepEqual(limit("decimal", 1.505, inputs, { input: { [D("any-input")]: { t: D("cents") } } }), at("", FINE));
});

test("an argument of another type gives only the problem of the type", () => {
  assert.deepEqual(limit(D("code"), 5), ["/definitions/v/rules/0/urn:acme:lab:rule:fits/limit rule-arguments: Must be a string for the parameter limit"]);
});

test("a list of names has each once and can be empty, and a list of choices has at least one, each once", () => {
  const refused = (rule: string, name: string, broken: string): string[] => [`/definitions/v/rules/0/${CORE}:${rule}/${name} rule-arguments: Must keep the rules of its type: ${broken}`];
  const names = (properties: unknown): string[] => lab({ v: { type: "object", properties: { x: "string" }, rules: [{ [`${CORE}:required-properties`]: { properties } }] } });
  assert.deepEqual([names("none"), names(["x", "x"]), names(["x"])], [[], refused("required-properties", "properties", "Must not have an item two times"), []]);
  assert.deepEqual(lab({ v: { type: "string", rules: [{ [`${CORE}:one-of-choices`]: { choices: ["a", "a"] } }] } }), refused("one-of-choices", "choices", "Must not have an item two times"));
});

test("a rule whose check gets one value and no object is refused at its use, and a check that is missing gives only its own problem", () => {
  const text = (input: string, check = "is-good-check"): string =>
    contract(
      [...definition("code", "string", [{ "urn:acme:billing:rule:is-good": "none" }]), ...definition("codes", "array", [], { items: "string" }), ...definition("notes", "map", [], { keys: "string", values: "string" })],
      ["  is-good:", "    description: The value is good", "    intent: States what is good", "    applies-to:", "      - string", `    check: urn:acme:billing:operation:${check}`, "    failure-message: Must be good", "    fix: Use a good value", "    severity: error"],
      ["  is-good-check:", "    description: True when the value is good", "    intent: Checks the rule is-good", "    type-parameters: none", `    input: ${input}`, "    outputs:", "      - result:", "          value: boolean", "          rules: none", "          when: always", "    rules: none"],
    );
  const at = `/definitions/code/rules/0/urn:acme:billing:rule:is-good ${RULE}:listed-place: Must be a rule whose check gets value, with the types of this place`;
  for (const input of ["string", "decimal", "boolean", "urn:acme:billing:definition:code", "urn:acme:billing:definition:codes", "urn:acme:billing:definition:notes"]) assert.deepEqual(found(text(input)), [at], input);
  for (const broken of [text("urn:acme:billing:definition:gone"), text("string", "gone-check")]) assert.deepEqual(found(broken).map((line) => line.split(" ")[1]!.split(":").at(-2)), ["known-part"]);
});
