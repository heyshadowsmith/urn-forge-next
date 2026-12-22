import assert from "node:assert/strict";
import { test } from "node:test";
import { lazy } from "valibot";
import { boolean, checkOrFail, Decimal, decimal, define, Failure, fill, fn, list, map, object, parse, parseOrFail, read, readJson, ruleCheck, string, unionByJsonType, valueOf, has, type Rule } from "./runtime.ts";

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
  assert.equal(issue(fn(), 1), "Must be a function");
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
  assert.deepEqual(result.ok ? [] : result.issues.map(({ path, message }) => [path, message]), [[["constructor"], "Must be short"]]);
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

test("read and has step only through own keys, so an inherited name such as constructor is not there", () => {
  assert.equal(read({ a: { b: 1 } }, ["a", "b"]), 1);
  assert.deepEqual(read({ a: 1 }, []), { a: 1 });
  assert.equal(has({ a: { b: 1 } }, ["a", "b"]), true);
  assert.equal(has({ a: { b: undefined } }, ["a", "b"]), false);
  assert.equal(has({ a: {} }, ["a", "b"]), false);
  for (const key of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
    assert.equal(read({}, [key]), undefined);
    assert.equal(read({ a: {} }, ["a", key]), undefined);
    assert.equal(has({}, [key]), false);
    assert.equal(has({ a: {} }, ["a", key, "name"]), false);
  }
  assert.equal(read({ a: undefined }, ["a", "b"]), undefined);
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
