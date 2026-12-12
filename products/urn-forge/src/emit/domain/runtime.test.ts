import assert from "node:assert/strict";
import { test } from "node:test";
import { boolean, cast, Decimal, decimal, define, ensure, Failure, fill, fn, has, list, map, object, parse, read, readJson, ruleCheck, string, unionByJsonType, unionByTag, variantOf, type Rule } from "./runtime.ts";

const minimum: Rule = {
  urn: "urn:urn-forge:core:rule:minimum",
  severity: "error",
  message: ["Must be at least ", { parameter: "bound" }],
  fix: ["Use ", { parameter: "bound" }, " or more"],
};

const atLeast = (input: { value: Decimal; bound: Decimal }): boolean => input.value.compare(input.bound) >= 0;

const required: Rule = {
  urn: "urn:urn-forge:core:rule:required",
  severity: "error",
  message: ["Must have ", { parameter: "properties" }],
  fix: ["Add each property of ", { parameter: "properties" }],
};

const hasAll = (input: { value: Record<string, unknown>; properties: string[] }): boolean => input.properties.every((name) => name in input.value);

test("the required rule reports each missing property at its own path, even when another property is wrong", () => {
  const schema = define("urn:acme:test:definition:pair", object({ a: string(), b: string(), c: string() }, "refuse-unknown"), ruleCheck(required, hasAll, { properties: ["a", "b", "c"] }));
  const found = (value: unknown): string[] => {
    const parsed = parse(schema, value);
    return parsed.ok ? [] : parsed.issues.map((issue) => `/${issue.path.join("/")} ${issue.rule} ${issue.message}`);
  };
  assert.deepEqual(found({ b: "x" }), ["/a urn:urn-forge:core:rule:required Must have a", "/c urn:urn-forge:core:rule:required Must have c"]);
  assert.deepEqual(found({ a: 1, b: "x" }), ["/a urn:urn-forge:core:issue:type Must be a string", "/c urn:urn-forge:core:rule:required Must have c"]);
  assert.deepEqual(found({ a: "x", b: "x", c: "x" }), []);
  assert.deepEqual(found(Decimal.of("7")), ["/ urn:urn-forge:core:issue:type Must be an object"]);
  assert.deepEqual(found(["a"]), ["/ urn:urn-forge:core:issue:type Must be an object"]);
});

test("a decimal keeps its shortest exact form", () => {
  assert.equal(Decimal.of("12.50").toString(), "12.5");
  assert.equal(Decimal.of("-0.0").toString(), "0");
  assert.equal(Decimal.of("100").toString(), "100");
  assert.equal(JSON.stringify({ amount: Decimal.of("0.10") }), '{"amount":"0.1"}');
  assert.throws(() => Decimal.of("1e3"), Failure);
  assert.throws(() => Decimal.of(" 1"), Failure);
});

test("decimal arithmetic is exact", () => {
  const [a, b] = [Decimal.of("0.1"), Decimal.of("0.2")];
  assert.equal(a.add(b).toString(), "0.3");
  assert.equal(a.multiply(b).toString(), "0.02");
  assert.equal(a.negate().toString(), "-0.1");
  assert.equal(Decimal.of("1.5").pow(3).toString(), "3.375");
  assert.equal(Decimal.of("7").pow(0).toString(), "1");
  assert.equal(Decimal.of("12.340").scaleOf(), 2);
  assert.equal(a.compare(b), -1);
  assert.ok(Decimal.of("2.0").equals(Decimal.of("2")));
});

test("division rounds by each mode", () => {
  const cases: [string, string, Record<string, string>][] = [
    ["5", "2", { down: "2", up: "3", floor: "2", ceiling: "3", "half-up": "3", "half-even": "2" }],
    ["-5", "2", { down: "-2", up: "-3", floor: "-3", ceiling: "-2", "half-up": "-3", "half-even": "-2" }],
    ["7", "2", { down: "3", up: "4", floor: "3", ceiling: "4", "half-up": "4", "half-even": "4" }],
    ["10", "3", { down: "3", up: "4", floor: "3", ceiling: "4", "half-up": "3", "half-even": "3" }],
  ];
  for (const [dividend, divisor, modes] of cases) {
    for (const [mode, expected] of Object.entries(modes)) {
      assert.equal(Decimal.of(dividend).divide(Decimal.of(divisor), 0, mode as never).toString(), expected, `${dividend} / ${divisor} ${mode}`);
    }
  }
  assert.equal(Decimal.of("1").divide(Decimal.of("3"), 4, "half-even").toString(), "0.3333");
  assert.throws(() => Decimal.of("1").divide(Decimal.of("0"), 2, "down"), Failure);
});

test("a square root rounds to its scale and fails below 0", () => {
  assert.equal(Decimal.of("2").sqrt(6, "down").toString(), "1.414213");
  assert.equal(Decimal.of("2").sqrt(6, "up").toString(), "1.414214");
  assert.equal(Decimal.of("6.25").sqrt(3, "half-even").toString(), "2.5");
  assert.equal(Decimal.of("2").sqrt(60, "down").toString(), "1.414213562373095048801688724209698078569671875376948073176679");
  assert.equal(Decimal.of(`1${"0".repeat(400)}`).sqrt(0, "down").toString(), `1${"0".repeat(200)}`);
  assert.throws(() => Decimal.of("-1").sqrt(2, "down"), Failure);
});

test("a message fills each parameter in its text form", () => {
  const parts = ["Must be one of ", { parameter: "choices" }, " and at least ", { parameter: "bound" }];
  assert.equal(fill(parts, { choices: ["up", Decimal.of("1.50"), true], bound: Decimal.of("2") }), "Must be one of up, 1.5, true and at least 2");
});

test("JSON numbers become exact decimals from their source text", () => {
  const value = readJson('{"amount": 0.10000000000000000001, "count": 1e2}') as Record<string, Decimal>;
  assert.equal(value.amount?.toString(), "0.10000000000000000001");
  assert.equal(value.count?.toString(), "100");
});

test("a decimal schema reads a number, a plain string or a decimal", () => {
  for (const input of [12.5, "12.50", Decimal.of("12.5")]) {
    const result = parse(decimal(), input);
    assert.ok(result.ok);
    if (result.ok) assert.equal(result.value.toString(), "12.5");
  }
  assert.deepEqual(parse(decimal(), "1e2"), {
    ok: false,
    issues: [{ rule: "urn:urn-forge:core:issue:type", path: [], message: "Must be a decimal", fix: "Use a number or a decimal string" }],
    warnings: [],
  });
});

test("a broken rule gives its URN, path, message and fix", () => {
  const schema = object({ amount: decimal(ruleCheck(minimum, atLeast, { bound: Decimal.of("1.5") })) }, "ignore-unknown");
  assert.deepEqual(parse(schema, { amount: 1 }), {
    ok: false,
    issues: [{ rule: minimum.urn, path: ["amount"], message: "Must be at least 1.5", fix: "Use 1.5 or more" }],
    warnings: [],
  });
});

test("a broken warning keeps the value and reports where it broke", () => {
  const warning: Rule = { ...minimum, urn: "urn:acme:billing:rule:large", severity: "warning" };
  const schema = list(decimal(ruleCheck(warning, atLeast, { bound: Decimal.of("10") })));
  const result = parse(schema, [12, 3]);
  assert.ok(result.ok);
  if (result.ok) {
    assert.deepEqual(result.value.map(String), ["12", "3"]);
    assert.deepEqual(result.warnings, [{ rule: warning.urn, path: [1], message: "Must be at least 10", fix: "Use 10 or more" }]);
  }
});

test("a check that fails while it runs breaks its rule", () => {
  const throwing = (): boolean => {
    throw new Failure("urn:urn-forge:core:operation:div", "the divisor is 0");
  };
  const result = parse(decimal(ruleCheck(minimum, throwing, { bound: Decimal.of("1") })), 2);
  assert.deepEqual(result.ok ? [] : result.issues.map((issue) => issue.rule), [minimum.urn]);
});

test("ignore-unknown drops unlisted keys and refuse-unknown fails on them", () => {
  const entries = { name: string() };
  assert.deepEqual(parse(object(entries, "ignore-unknown"), { name: "a", extra: 1 }), { ok: true, value: { name: "a" }, warnings: [] });
  assert.deepEqual(parse(object(entries, "refuse-unknown"), { name: "a", extra: 1 }), {
    ok: false,
    issues: [{ rule: "urn:urn-forge:core:issue:unknown-key", path: ["extra"], message: "Must not be here", fix: "Remove the key" }],
    warnings: [],
  });
  assert.deepEqual(parse(object(entries, "ignore-unknown"), {}), { ok: true, value: {}, warnings: [] });
});

test("each shape issue names its kind", () => {
  const issue = (schema: Parameters<typeof parse>[0], input: unknown) => {
    const result = parse(schema, input);
    return result.ok ? undefined : result.issues[0]?.message;
  };
  assert.equal(issue(string(), 1), "Must be a string");
  assert.equal(issue(boolean(), "yes"), "Must be true or false");
  assert.equal(issue(object({}, "ignore-unknown"), []), "Must be an object");
  assert.equal(issue(list(string()), "a"), "Must be a list");
  assert.equal(issue(map(string(), string()), [1]), "Must be a map");
  assert.equal(issue(unionByJsonType({ string: string() }), true), "Must be one of its variants");
  assert.equal(issue(fn(), 1), "Must be a function");
});

test("a union by JSON type parses with the variant that fits", () => {
  const schema = unionByJsonType({ number: decimal(), string: string(), object: object({ code: string() }, "ignore-unknown") });
  const values = [5, "a", { code: "x" }].map((input) => parse(schema, input)).map((result) => (result.ok ? result.value : undefined));
  assert.ok(values[0] instanceof Decimal);
  assert.deepEqual(values.slice(1), ["a", { code: "x" }]);
  assert.deepEqual(parse(schema, { code: 1 }), {
    ok: false,
    issues: [{ rule: "urn:urn-forge:core:issue:type", path: ["code"], message: "Must be a string", fix: "Use a string" }],
    warnings: [],
  });
});

test("a map parses each value under its key", () => {
  const result = parse(map(string(), decimal()), { a: 1, b: "2.0" });
  assert.deepEqual(result.ok ? Object.fromEntries(Object.entries(result.value).map(([key, value]) => [key, value.toString()])) : undefined, { a: "1", b: "2" });
});

test("a map checks each key with its key schema", () => {
  const short: Rule = { urn: "urn:acme:test:rule:short", severity: "error", message: ["Must be short"], fix: ["Shorten it"] };
  const result = parse(map(string(ruleCheck(short, (input: { value: string }) => input.value.length < 3, {})), decimal()), { ab: 1, abcd: 2 });
  assert.deepEqual(result.ok ? [] : result.issues, [{ rule: short.urn, path: ["abcd"], message: "Must be short", fix: "Shorten it" }]);
});

test("a tagged union parses the variant its tag names and keeps the tag", () => {
  const card = object({ last: string() }, "refuse-unknown");
  const bank = object({ iban: string() }, "refuse-unknown");
  const schema = unionByTag("kind", { card, bank });
  assert.deepEqual(parse(schema, { kind: "bank", iban: "DE1" }), { ok: true, value: { kind: "bank", iban: "DE1" }, warnings: [] });
  assert.deepEqual(parse(schema, { kind: "cash" }), {
    ok: false,
    issues: [{ rule: "urn:urn-forge:core:issue:type", path: ["kind"], message: "Must be one of its variants", fix: "Use a value of one of its variants" }],
    warnings: [],
  });
  const bad = parse(schema, { kind: "card", last: 4, extra: true });
  assert.deepEqual(bad.ok ? [] : bad.issues.map((issue) => [issue.rule, issue.path]), [
    ["urn:urn-forge:core:issue:type", ["last"]],
    ["urn:urn-forge:core:issue:unknown-key", ["extra"]],
  ]);
});

test("a tagged union keeps the value and the tag when a variant warns", () => {
  const long: Rule = { urn: "urn:acme:test:rule:long", severity: "warning", message: ["Is long"], fix: ["Shorten it"] };
  const card = object({ last: string(ruleCheck(long, (input: { value: string }) => input.value.length < 4, {})) }, "ignore-unknown");
  const result = parse(unionByTag("kind", { card }), { kind: "card", last: "12345" });
  assert.deepEqual(result, { ok: true, value: { kind: "card", last: "12345" }, warnings: [{ rule: long.urn, path: ["last"], message: "Is long", fix: "Shorten it" }] });
});

test("a defined schema runs its rules on its base and brands the value", () => {
  const cents = define<Decimal>("urn:acme:billing:definition:cents", decimal(), ruleCheck(minimum, atLeast, { bound: Decimal.of("1") }));
  assert.deepEqual(parse(cents, 0).ok, false);
  const result = parse(cents, 2);
  assert.ok(result.ok && result.value.equals(Decimal.of("2")));
});

test("a cast parses a value into a definition, and throws a Failure that holds the issues", () => {
  const cents = define<Decimal>("urn:acme:billing:definition:cents", decimal(), ruleCheck(minimum, atLeast, { bound: Decimal.of("1") }));
  assert.ok(cast(cents, Decimal.of("2"), "urn:acme:billing:operation:total").equals(Decimal.of("2")));
  assert.throws(
    () => cast(cents, Decimal.of("0"), "urn:acme:billing:operation:total"),
    (error: unknown) =>
      error instanceof Failure &&
      error.operation === "urn:acme:billing:operation:total" &&
      error.reason === "Must be at least 1" &&
      error.issues.length === 1 &&
      error.issues[0]?.rule === minimum.urn,
  );
});

test("ensure gives the value back when each rule holds, and drops warnings", () => {
  const warning: Rule = { ...minimum, severity: "warning" };
  const value = Decimal.of("0");
  assert.equal(ensure(value, "urn:acme:billing:operation:total", ruleCheck(warning, atLeast, { bound: Decimal.of("1") })), value);
  assert.throws(() => ensure(value, "urn:acme:billing:operation:total", ruleCheck(minimum, atLeast, { bound: Decimal.of("1") })), Failure);
});

test("read follows a path, has finds an optional property, and variantOf names a variant", () => {
  const value = { shape: { radius: Decimal.of("2") }, note: undefined };
  assert.ok((read(value, ["shape", "radius"]) as Decimal).equals(Decimal.of("2")));
  assert.equal(has(value, ["shape", "radius"]), true);
  assert.equal(has(value, ["shape", "side"]), false);
  assert.equal(variantOf({ kind: "card" }, "kind"), "card");
  assert.equal(variantOf(Decimal.of("1"), { number: "amount", string: "text" }), "amount");
  assert.equal(variantOf("x", { number: "amount", string: "text" }), "text");
});

test("a rule of an operation checks its input, and a rule of an output checks the output with the input", () => {
  const covers: Rule = { urn: "urn:acme:orders:rule:covers", severity: "error", message: ["Must cover ", { parameter: "owed" }], fix: ["Pay more"] };
  const seen: unknown[] = [];
  const check = (input: Record<string, unknown>): boolean => {
    seen.push(input);
    return false;
  };
  assert.throws(() => ensure("in", "urn:acme:orders:operation:pay", ruleCheck(covers, check, { owed: Decimal.of("2") }, "input")), Failure);
  assert.throws(() => ensure("out", "urn:acme:orders:operation:pay", ruleCheck(covers, check, { owed: Decimal.of("2"), input: "in" }, "output")), Failure);
  assert.deepEqual(JSON.parse(JSON.stringify(seen)), [
    { owed: "2", input: "in" },
    { owed: "2", input: "in", output: "out" },
  ]);
});
