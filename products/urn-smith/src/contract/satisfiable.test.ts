import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./check-set.ts";

const CORE = "urn:urn-smith:core";
const RULE = "urn:urn-smith:contract-checking:rule:";
const own = (name: string, section = "definition"): string => `urn:acme:lab:${section}:${name}`;
const about = { description: "A part of the lab", intent: "Gives the test a part" };
const core = (name: string, given: unknown = "none") => ({ [`${CORE}:rule:${name}`]: given });
const part = (type: unknown, ...rules: unknown[]) => ({ ...about, type, "type-parameters": "none", rules: rules.length === 0 ? "none" : rules });
const list = (items: unknown, ...rules: unknown[]) => ({ ...part("array", ...rules), items });
const map = (keys: unknown, ...rules: unknown[]) => ({ ...part("map", ...rules), keys, values: "decimal" });
const object = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ ...part("object", core("required-properties", { properties: required })), properties });
const bound = (name: string, value: number) => core(name, { bound: value });
const count = (name: string, value: number) => core(name, { count: value });
const choices = (...given: unknown[]) => core("one-of-choices", { choices: given });
const format = (name: string) => core("standard-format", { format: name });
const digits = (value: number) => core("at-most-fraction-digits", { digits: value });
const factor = (value: number) => core("multiple-of-factor", { factor: value });

const found = (definitions: Record<string, unknown>, others: Record<string, unknown> = {}): string[] =>
  checkContractFile("lab.contract.yaml", stringify({ contract: { namespace: "acme", domain: "lab", version: "1.0.0", ...about }, uses: { [CORE]: "0.1.0" }, definitions, rules: "none", operations: "none", ...others })).map(
    ({ path, rule, message }) => `${path} ${rule.replace(RULE, "")}: ${message}`,
  );

const IMPOSSIBLE: Record<string, [Record<string, unknown>, string, string]> = {
  "a uuid of at most 16 characters": [{ a: part("string", format("uuid"), count("at-most-characters", 16)) }, "a", "standard-format uuid and at-most-characters 16 refuse each one"],
  "a date of at least 11 characters": [{ a: part("string", format("date"), count("at-least-characters", 11)) }, "a", "at-least-characters 11 and standard-format date refuse each one"],
  "a date of at most 9 characters": [{ a: part("string", format("date"), count("at-most-characters", 9)) }, "a", "standard-format date and at-most-characters 9 refuse each one"],
  "a uuid of at most 35 characters": [{ a: part("string", format("uuid"), count("at-most-characters", 35)) }, "a", "standard-format uuid and at-most-characters 35 refuse each one"],
  "a uuid of at least 37 characters": [{ a: part("string", format("uuid"), count("at-least-characters", 37)) }, "a", "at-least-characters 37 and standard-format uuid refuse each one"],
  "a time of at most 8 characters": [{ a: part("string", format("time"), count("at-most-characters", 8)) }, "a", "standard-format time and at-most-characters 8 refuse each one"],
  "a date-time of at most 19 characters": [{ a: part("string", format("date-time"), count("at-most-characters", 19)) }, "a", "standard-format date-time and at-most-characters 19 refuse each one"],
  "an email of at most 2 characters": [{ a: part("string", format("email"), count("at-most-characters", 2)) }, "a", "standard-format email and at-most-characters 2 refuse each one"],
  "a uri of at most 1 character": [{ a: part("string", format("uri"), count("at-most-characters", 1)) }, "a", "standard-format uri and at-most-characters 1 refuse each one"],
  "a date that is also a uuid": [{ a: part("string", format("date")), b: part(own("a"), format("uuid")) }, "b", "standard-format uuid and standard-format date refuse each one"],
  "choices that are all too short": [{ a: part("string", choices("a", "b"), count("at-least-characters", 2)) }, "a", "each choice of one-of-choices breaks another rule"],
  "choices that are all below the bound": [{ a: part("decimal", choices(1, 2), bound("at-least-bound", 5)) }, "a", "each choice of one-of-choices breaks another rule"],
  "choices that no pattern matches": [{ a: part("string", choices("a", "b"), core("matches-pattern", { pattern: "[0-9]+" })) }, "a", "each choice of one-of-choices breaks another rule"],
  "choices that share no choice across a narrowing": [{ a: part("string", choices("a", "b")), b: part(own("a"), choices("c")) }, "b", "each choice of one-of-choices breaks another rule"],
  "bounds that cross in a narrowing": [{ a: part("decimal", bound("at-least-bound", 5)), b: part(own("a"), bound("at-most-bound", 2)) }, "b", "at-least-bound 5 and at-most-bound 2 refuse each one"],
  "an exclusive bound that meets a bound in a narrowing": [{ a: part("decimal", bound("more-than-bound", 5)), b: part(own("a"), bound("at-most-bound", 5)) }, "b", "more-than-bound 5 and at-most-bound 5 refuse each one"],
  "lengths that cross in a narrowing": [{ a: part("string", count("at-most-characters", 8)), b: part(own("a"), count("at-least-characters", 10)) }, "b", "at-least-characters 10 and at-most-characters 8 refuse each one"],
  "bounds with no number of 1 digit between them": [{ a: part("decimal", digits(1)), b: part(own("a"), bound("at-least-bound", 0.05), bound("less-than-bound", 0.1)) }, "b", "at-least-bound 0.05, less-than-bound 0.1 and at-most-fraction-digits 1 refuse each one"],
  "exclusive bounds next to each other with no digits": [{ a: part("decimal", digits(0), bound("more-than-bound", 1), bound("less-than-bound", 2)) }, "a", "more-than-bound 1, less-than-bound 2 and at-most-fraction-digits 0 refuse each one"],
  "bounds with no multiple between them": [{ a: part("decimal", factor(5), bound("at-least-bound", 6), bound("at-most-bound", 9)) }, "a", "at-least-bound 6, at-most-bound 9 and multiple-of-factor 5 refuse each one"],
  "at most -1 characters": [{ a: part("string", count("at-most-characters", -1)) }, "a", "at-most-characters -1 refuses each one"],
  "at most -1 items": [{ a: list("string", count("at-most-items", -1)) }, "a", "at-most-items -1 refuses each one"],
  "at most -1 entries": [{ a: map("string", count("at-most-entries", -1)) }, "a", "at-most-entries -1 refuses each one"],
  "item counts that cross in a narrowing": [{ a: list("string", count("at-most-items", 2)), b: part(own("a"), count("at-least-items", 3)) }, "b", "at-least-items 3 and at-most-items 2 refuse each one"],
  "entry counts that cross in a narrowing": [{ a: map("string", count("at-most-entries", 2)), b: part(own("a"), count("at-least-entries", 3)) }, "b", "at-least-entries 3 and at-most-entries 2 refuse each one"],
  "a bound that meets an exclusive bound in a narrowing": [{ a: part("decimal", bound("at-least-bound", 5)), b: part(own("a"), bound("less-than-bound", 5)) }, "b", "at-least-bound 5 and less-than-bound 5 refuse each one"],
  "bounds with no multiple of a negative factor between them": [{ a: part("decimal", factor(-5), bound("at-least-bound", 6), bound("at-most-bound", 9)) }, "a", "at-least-bound 6, at-most-bound 9 and multiple-of-factor -5 refuse each one"],
  "3 distinct booleans": [{ a: list("boolean", core("distinct-items"), count("at-least-items", 3)) }, "a", "distinct-items and at-least-items 3 refuse each one, because an item has only 2 values"],
  "3 distinct items of 2 choices, in a narrowing": [
    { size: part("string", choices("s", "m")), a: list(own("size"), core("distinct-items")), b: part(own("a"), count("at-least-items", 3)) },
    "b",
    "distinct-items and at-least-items 3 refuse each one, because an item has only 2 values",
  ],
  "3 distinct booleans of a generic list": [
    { a: part({ [`${CORE}:definition:list-of`]: { t: "boolean" } }, core("distinct-items"), count("at-least-items", 3)) },
    "a",
    "distinct-items and at-least-items 3 refuse each one, because an item has only 2 values",
  ],
  "3 distinct booleans of a generic list of a generic list": [
    { bag: { ...part({ [`${CORE}:definition:list-of`]: { t: "u" } }), "type-parameters": { u: "any" } }, a: part({ [own("bag")]: { u: "boolean" } }, core("distinct-items"), count("at-least-items", 3)) },
    "a",
    "distinct-items and at-least-items 3 refuse each one, because an item has only 2 values",
  ],
  "3 entries with 2 keys": [{ size: part("string", choices("s", "m")), a: map(own("size"), count("at-least-entries", 3)) }, "a", "at-least-entries 3 refuses each one, because a key has only 2 values"],
};

for (const [name, [definitions, at, reason]] of Object.entries(IMPOSSIBLE)) {
  test(`check refuses ${name}`, () => {
    assert.deepEqual(found(definitions), [`/definitions/${at}/rules satisfiable-definition: Must have a value, but ${reason}`]);
  });
}

const POSSIBLE: Record<string, Record<string, unknown>> = {
  "a uuid of 36 characters": { a: part("string", format("uuid"), count("at-least-characters", 36), count("at-most-characters", 36)) },
  "the shortest text of each format": {
    a: part("string", format("date"), count("at-most-characters", 10)),
    b: part("string", format("time"), count("at-most-characters", 9)),
    c: part("string", format("date-time"), count("at-most-characters", 20)),
    d: part("string", format("email"), count("at-most-characters", 3)),
    e: part("string", format("uri"), count("at-most-characters", 2)),
    f: part("string", format("email"), count("at-least-characters", 100)),
  },
  "one choice that keeps each rule": { a: part("string", choices("a", "bb"), count("at-least-characters", 2)), b: part(own("a"), choices("bb", "c")) },
  "bounds that meet": { a: part("decimal", bound("at-least-bound", 5)), b: part(own("a"), bound("at-most-bound", 5)) },
  "bounds with one number of 1 digit": { a: part("decimal", digits(1)), b: part(own("a"), bound("at-least-bound", 0.05), bound("at-most-bound", 0.1)) },
  "bounds with one multiple below 0": { a: part("decimal", factor(5), bound("at-least-bound", -9), bound("less-than-bound", -4)) },
  "one number of 2 digits between exclusive bounds": { a: part("decimal", digits(2), bound("more-than-bound", 1), bound("less-than-bound", 1.02)) },
  "a multiple of a negative factor": { a: part("decimal", factor(-5), bound("at-least-bound", 6), bound("at-most-bound", 10)) },
  "a multiple of a factor above 10": { a: part("decimal", factor(12), bound("more-than-bound", 12), bound("at-most-bound", 24)) },
  "a list and a map with no entry": { a: list("string", count("at-most-items", 0)), b: map("string", count("at-most-entries", 0)) },
  "a multiple of the factor that is the lower bound": { a: part("decimal", factor(5), bound("at-least-bound", 5), bound("at-most-bound", 9)) },
  "one multiple above an exclusive bound": { a: part("decimal", factor(5), bound("more-than-bound", 6), bound("at-most-bound", 10)) },
  "3 distinct numbers": { a: list("decimal", core("distinct-items"), count("at-least-items", 3)) },
  "2 distinct booleans": { a: list("boolean", core("distinct-items"), count("at-least-items", 2)) },
  "3 booleans that can repeat": { a: list("boolean", count("at-least-items", 3)) },
  "2 entries with 2 keys": { size: part("string", choices("s", "m")), a: map(own("size"), count("at-least-entries", 2)) },
};

for (const [name, definitions] of Object.entries(POSSIBLE)) {
  test(`check takes ${name}`, () => {
    assert.deepEqual(found(definitions), []);
  });
}

test("a definition that narrows an impossible one gets no problem of its own", () => {
  const definitions = { a: part("string", count("at-most-characters", -1)), b: part(own("a"), count("at-least-characters", 1)), c: part(own("b")) };
  assert.deepEqual(found(definitions).map((line) => line.split(" ")[0]), ["/definitions/a/rules"]);
});

test("a cycle of definitions gives no problem of a value", () => {
  assert.deepEqual(found({ a: part(own("b")), b: part(own("a")) }).filter((line) => line.includes("satisfiable")), []);
});

test("a rule argument that no other check refuses yet, such as a factor of 0, stops no check", () => {
  for (const rule of [factor(0), digits(1.5), digits(-1)]) assert.deepEqual(found({ a: part("decimal", rule, bound("at-least-bound", 0), bound("at-most-bound", 2)) }).filter((line) => line.includes("satisfiable")), []);
  assert.deepEqual(found({ a: part("decimal", factor(0), choices(1)) }).filter((line) => line.includes("satisfiable")), []);
});

test("a required property that the object does not have is refused at its place, with the properties of the object", () => {
  const at = `rules/0/${CORE}:rule:required-properties/properties`;
  assert.deepEqual(found({ a: object({ x: "string", z: "decimal" }, ["x", "y"]) }), [`/definitions/a/${at}/1 known-property: Must be a property of the object, which has x, z`]);
  assert.deepEqual(found({ a: object({ x: "string", w: "string", z: "decimal" }, ["x"]), b: part(own("a"), core("required-properties", { properties: ["y", "z"] })) }), [
    `/definitions/b/${at}/0 known-property: Must be a property of the object, which has x, w, z`,
  ]);
});

const operation = (outputs: unknown) => ({ ...about, "type-parameters": "none", input: own("in"), outputs, rules: "none" });
const answer = (value: unknown) => [{ result: { value, rules: "none", when: "always" } }];
const checkedBy = (outputs: unknown): string[] =>
  found(
    { in: object({ value: "decimal" }), yes: part("boolean") },
    {
      rules: { even: { ...about, "applies-to": ["decimal"], check: own("even-check", "operation"), "failure-message": "Must be even", fix: "Change it", severity: "error" } },
      operations: { "even-check": operation(outputs), odd: operation(answer("boolean")) },
    },
  );

test("a rule whose check gives no boolean, or can give two outputs, is refused at its check", () => {
  const problem = ["/rules/even/check rule-check-gives-boolean: Must name an operation whose only output is a boolean"];
  assert.deepEqual(checkedBy(answer("decimal")), problem);
  assert.deepEqual(checkedBy(answer("none")), problem);
  assert.deepEqual(checkedBy([{ yes: { value: "boolean", rules: "none", when: own("odd", "operation") } }, { no: { value: "boolean", rules: "none", when: "otherwise" } }]), problem);
});

test("a rule whose check gives a boolean, or a definition that narrows one, is taken", () => {
  assert.deepEqual(checkedBy(answer("boolean")), []);
  assert.deepEqual(checkedBy(answer(own("yes"))), []);
});

const boxed = (t: unknown): string[] => found({ box: { ...object({ item: "t" }), "type-parameters": { t: ["string", "boolean"] } }, name: part("string"), names: list("string"), use: object({ x: { [own("box")]: { t } } }) });

test("a type argument of a kind that its parameter does not list is refused at its path", () => {
  const at = `/definitions/use/properties/x/${own("box")}/t`;
  const problem = "type-arguments-match: Must be string or boolean, the kinds that the type parameter t takes";
  assert.deepEqual(boxed("decimal"), [`${at} ${problem}`]);
  assert.deepEqual(boxed(own("names")), [`${at} ${problem}`]);
  assert.deepEqual(boxed("string"), []);
  assert.deepEqual(boxed(own("name")), []);
});

test("a type parameter as a type argument must take no kind that the other parameter does not list", () => {
  const box = { ...object({ item: "t" }), "type-parameters": { t: ["string", "boolean"] } };
  const use = (kinds: unknown): string[] => found({ box, use: { ...object({ x: { [own("box")]: { t: "u" } } }), "type-parameters": { u: kinds } } });
  assert.deepEqual(use(["boolean"]), []);
  assert.deepEqual(use(["boolean", "decimal"]).map((line) => line.split(": ")[0]), [`/definitions/use/properties/x/${own("box")}/t type-arguments-match`]);
  assert.equal(use("any").length, 1);
});
