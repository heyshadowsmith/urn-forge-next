import assert from "node:assert/strict";
import { test } from "node:test";
import { lazy } from "valibot";
import { boolean, checkOrFail, Decimal, decimal, define, Failure, fill, json, list, map, object, parse, parseOrFail, readJson, ruleCheck, string, unionByJsonType, valueOf, type Rule } from "./runtime.ts";

const minimum: Rule = {
  urn: "urn:urn-smith:core:rule:at-least-bound",
  severity: "error",
  message: ["Must be at least ", { parameter: "bound" }],
  fix: ["Use ", { parameter: "bound" }, " or more"],
};

const atLeast = (input: { value: Decimal; bound: Decimal }): boolean => input.value.compare(input.bound) >= 0;

test("a message fills each parameter in its text form", () => {
  const parts = ["Must be one of ", { parameter: "choices" }, " and at least ", { parameter: "bound" }, " in ", { parameter: "place" }];
  assert.equal(
    fill(parts, { choices: ["up", Decimal.of("1.50"), true], bound: Decimal.of("2"), place: { zone: "eu" } }),
    'Must be one of up, 1.5, true and at least 2 in {"zone":"eu"}',
  );
});

test("JSON numbers become exact decimals from their source text", () => {
  const value = readJson('{"amount": 0.10000000000000000001, "count": 1e2}') as Record<string, Decimal>;
  assert.equal(value.amount?.toString(), "0.10000000000000000001");
  assert.equal(value.count?.toString(), "100");
});

test("a broken rule gives its URN, path, message and fix", () => {
  const schema = object({ amount: decimal(ruleCheck(minimum, atLeast, { bound: Decimal.of("1.5") })) });
  assert.deepEqual(parse(schema, { amount: 1 }), {
    ok: false,
    issues: [{ rule: minimum.urn, path: ["amount"], message: "Must be at least 1.5", fix: "Use 1.5 or more" }],
    warnings: [],
  });
});

test("each shape issue names its kind", () => {
  const issue = (schema: Parameters<typeof parse>[0], input: unknown) => {
    const result = parse(schema, input);
    return result.ok ? undefined : result.issues[0]?.message;
  };
  assert.equal(issue(string(), 1), "Must be a string");
  assert.equal(issue(boolean(), "yes"), "Must be true or false");
  assert.equal(issue(object({}), []), "Must be an object");
  assert.equal(issue(list(string()), "a"), "Must be a list");
  assert.equal(issue(map(string(), string()), [1]), "Must be a map");
  assert.equal(issue(unionByJsonType({ string: string() }), true), "Must be one of its variants");
});

test("a shape issue names the core rule that the parse enforces", () => {
  const rule = (schema: Parameters<typeof parse>[0], input: unknown) => {
    const result = parse(schema, input);
    return result.ok ? undefined : result.issues[0]?.rule;
  };
  assert.equal(rule(string(), 1), "urn:urn-smith:core:rule:value-fits-type");
  assert.equal(rule(object({}), { extra: true }), "urn:urn-smith:core:rule:known-key");
  assert.equal(rule(object({ amount: decimal() }), { amount: 1, note: "hi" }), "urn:urn-smith:core:rule:known-key");
});

test("a map refuses the keys constructor, prototype and __proto__ at the key, in place of dropping them", () => {
  for (const key of ["constructor", "prototype", "__proto__"]) {
    assert.deepEqual(parse(map(string(), string()), readJson(`{"${key}": "a", "b": "c"}`)), {
      ok: false,
      issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: [key], message: "Must not use the key constructor, prototype or __proto__", fix: "Use another key" }],
      warnings: [],
    });
  }
});

test("a map whose key type refuses the key constructor gives the rule of the key type", () => {
  const key = string(ruleCheck({ ...minimum, message: ["Must be short"] }, ({ value }: { value: string }) => value.length < 3, {}));
  const result = parse(map(key, string()), { constructor: "a" });
  assert.deepEqual(result.ok ? [] : result.issues.map(({ path, message }) => [path, message]), [[["constructor"], 'Key "constructor": Must be short']]);
  const warned = string(ruleCheck({ ...minimum, severity: "warning" }, () => false, {}));
  const kept = parse(map(warned, string()), { constructor: "a" });
  assert.deepEqual(kept.ok ? [] : kept.issues.map(({ path, message }) => [path, message]), [[["constructor"], "Must not use the key constructor, prototype or __proto__"]]);
});

test("valueOf gives the own value of a key of a record, and undefined for each other key or value", () => {
  assert.equal(valueOf({ uses: "none" }, "uses"), "none");
  assert.equal(valueOf({ uses: "none" }, "rules"), undefined);
  for (const key of ["constructor", "toString", "__proto__", "hasOwnProperty"]) assert.equal(valueOf({}, key), undefined);
  for (const value of [null, undefined, "text", ["a"], Decimal.of("1")]) assert.equal(valueOf(value, "length"), undefined);
});

test("valueOf reads only an own key, so an inherited name such as constructor is not there", () => {
  assert.equal(valueOf({ a: 1 }, "a"), 1);
  for (const key of ["constructor", "toString", "__proto__", "hasOwnProperty"]) assert.equal(valueOf({}, key), undefined);
});

test("a rule whose check is not written yet refuses a value with a message of its own, and names the check", () => {
  const operation = "urn:acme:billing:operation:minimum-check";
  const missing = (): never => {
    throw new Failure(operation, "is not written yet");
  };
  const issue = { rule: minimum.urn, path: [], message: `Cannot be checked, because ${operation} is not written yet`, fix: `Write ${operation} in the implementation`, unwritten: operation };
  assert.deepEqual(parse(decimal(ruleCheck(minimum, missing, { bound: Decimal.of("1") })), 2), { ok: false, issues: [issue], warnings: [] });
  const warned = parse(decimal(ruleCheck({ ...minimum, severity: "warning" }, missing, { bound: Decimal.of("1") })), 2);
  assert.deepEqual([warned.ok, warned.warnings], [true, [issue]]);
});

test("checkOrFail returns a value that keeps each check, and throws a Failure that names the operation", () => {
  const atLeastOne = ruleCheck(minimum, atLeast, { bound: Decimal.of("1") });
  assert.ok(checkOrFail(Decimal.of("2"), "urn:acme:billing:operation:total", atLeastOne).equals(Decimal.of("2")));
  assert.throws(
    () => checkOrFail(Decimal.of("0"), "urn:acme:billing:operation:total", atLeastOne),
    (error: unknown) => error instanceof Failure && error.operation === "urn:acme:billing:operation:total" && error.reason === "Must be at least 1",
  );
});

test("parseOrFail parses a value into a definition, and throws a Failure that holds the issues", () => {
  const cents = define<Decimal>("urn:acme:billing:definition:cents", decimal(), ruleCheck(minimum, atLeast, { bound: Decimal.of("1") }));
  assert.ok(parseOrFail(cents, Decimal.of("2"), "urn:acme:billing:operation:total").equals(Decimal.of("2")));
  assert.throws(
    () => parseOrFail(cents, Decimal.of("0"), "urn:acme:billing:operation:total"),
    (error: unknown) =>
      error instanceof Failure &&
      error.operation === "urn:acme:billing:operation:total" &&
      error.reason === "Must be at least 1" &&
      error.issues.length === 1 &&
      error.issues[0]?.rule === minimum.urn,
  );
});

test("an error that is not a Failure in a check stops the parse, and does not break the rule", () => {
  const broken = (): boolean => {
    throw new TypeError("a bug in the check");
  };
  assert.throws(() => parse(decimal(ruleCheck(minimum, broken, { bound: Decimal.of("1") })), 2), TypeError);
});

test("a value that holds itself gives an issue at the place where it meets itself, in place of a stack overflow", () => {
  const tree: Parameters<typeof parse>[0] = object({ name: string(), kids: list(lazy(() => tree)) });
  const node: { name: string; kids: unknown[] } = { name: "a", kids: [] };
  node.kids.push({ name: "b", kids: [node] });
  assert.deepEqual(parse(tree, node), {
    ok: false,
    issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: ["kids", 0, "kids", 0], message: "Must not contain itself", fix: "Use a value that ends, as a JSON value does" }],
    warnings: [],
  });
});

test("a value that holds one part twice, with no cycle, parses", () => {
  const leaf = { name: "a" };
  assert.equal(parse(list(object({ name: string() })), [leaf, leaf]).ok, true);
});

const issuesOf = (schema: Parameters<typeof parse>[0], value: unknown): string[] => {
  const result = parse(schema, value);
  return result.ok ? [] : result.issues.map(({ path, message }) => `/${path.join("/")} ${message}`);
};

test("an object that JSON cannot hold, such as a Map, a Set, a Date or a class instance, is not an object, a map or a variant", () => {
  class Lamp {
    hours = "1";
  }
  for (const value of [new Map([["a", "1"]]), new Set(["a"]), new Date(0), new Lamp()]) {
    assert.deepEqual(issuesOf(map(string(), string()), value), ["/ Must be a map"]);
    assert.deepEqual(issuesOf(object({ hours: string() }), value), ["/ Must be an object"]);
    assert.deepEqual(issuesOf(unionByJsonType({ object: map(string(), string()) }), value), ["/ Must be one of its variants"]);
  }
  assert.deepEqual(issuesOf(map(string(), string()), Object.assign(Object.create(null) as object, { a: "1" })), []);
});

test("a property or a key whose value is undefined counts as missing, as in JSON", () => {
  assert.deepEqual(parse(object({ id: string(), note: string() }), { id: "1", note: undefined }), { ok: true, value: { id: "1" }, warnings: [] });
  assert.deepEqual(parse(object({ id: string() }), { id: "1", other: undefined }), { ok: true, value: { id: "1" }, warnings: [] });
  assert.deepEqual(parse(map(string(), string()), { a: "1", b: undefined }), { ok: true, value: { a: "1" }, warnings: [] });
  assert.deepEqual(issuesOf(list(string()), ["a", undefined]), ["/1 Must be a string"]);
});

test("json reads any JSON value with exact decimals, or only the kinds that it is given", () => {
  assert.deepEqual(parse(json(), { a: [1, "x", true, { b: 2.5 }] }), { ok: true, value: { a: [Decimal.of("1"), "x", true, { b: Decimal.of("2.5") }] }, warnings: [] });
  assert.deepEqual(issuesOf(json(), { a: [new Date(0), null] }), ["/a/0 Must be one of its variants", "/a/1 Must be one of its variants"]);
  assert.deepEqual(parse(json("decimal", "string"), 4), { ok: true, value: Decimal.of("4"), warnings: [] });
  assert.deepEqual(issuesOf(json("decimal", "string"), true), ["/ Must be one of its variants"]);
  assert.deepEqual(issuesOf(json("array"), {}), ["/ Must be one of its variants"]);
});

test("an issue of a map key names the key, and an issue of its value does not", () => {
  const short = string(ruleCheck({ ...minimum, message: ["Must be short"] }, ({ value }: { value: string }) => value.length < 3, {}));
  const found = (value: unknown): unknown => {
    const result = parse(object({ codes: map(short, boolean()) }), { codes: value });
    return result.ok ? [] : result.issues.map(({ path, message }) => [path, message]);
  };
  assert.deepEqual(found({ long: true }), [[["codes", "long"], 'Key "long": Must be short']]);
  assert.deepEqual(found({ ab: "x" }), [[["codes", "ab"], "Must be true or false"]]);
  assert.deepEqual(found({ long: "x" }), [[["codes", "long"], 'Key "long": Must be short'], [["codes", "long"], "Must be true or false"]]);
});

test("a warning about a map key names the key too", () => {
  const warned = string(ruleCheck({ ...minimum, severity: "warning", message: ["Should be short"] }, () => false, {}));
  assert.deepEqual(parse(map(warned, string()), { a: "b" }).warnings.map(({ message }) => message), ['Key "a": Should be short']);
});

test("a string refuses half of a surrogate pair, in a value, a key and a value of any type", () => {
  const refused = "Must be valid text, with no half of a surrogate pair";
  const found = (schema: Parameters<typeof parse>[0], value: unknown): unknown => {
    const result = parse(schema, value);
    return result.ok ? "" : result.issues[0]?.message;
  };
  for (const text of ["a\ud800", "\udc00", "\ude00\ud83d", readJson('"\\ud83d"')]) {
    assert.equal(found(string(), text), refused);
    assert.equal(found(json(), [text]), refused);
    assert.match(String(found(map(string(), string()), { [text as string]: "a" })), /^Key ".*": Must be valid text/u);
  }
  for (const text of ["", "a", "\u{1f600}", "\ufffd"]) assert.equal(found(string(), text), "");
});
