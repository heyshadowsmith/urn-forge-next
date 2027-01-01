import assert from "node:assert/strict";
import { test } from "node:test";
import { lazy, safeParse } from "valibot";
import { boolean, checkOrFail, Decimal, decimal, define, Failure, fill, json, list, map, object, parse, parseOrFail, readJson, type Mode, ruleCheck, string, unionByJsonType, unionByTag, valueOf, type Rule } from "./runtime.ts";

const minimum: Rule = {
  urn: "urn:urn-smith:core:rule:at-least-bound",
  severity: "error",
  message: ["Must be at least ", { parameter: "bound" }],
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

test("a broken rule gives its URN, path and message", () => {
  const schema = object({ amount: decimal(ruleCheck(minimum, atLeast, { bound: Decimal.of("1.5") })) });
  assert.deepEqual(parse(schema, { amount: 1 }), {
    ok: false,
    issues: [{ rule: minimum.urn, path: ["amount"], message: "Must be at least 1.5" }],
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
  assert.equal(issue(unionByJsonType({ string: string() }), true), "Must be a string");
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
      issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: [key], message: "Must not use the key constructor, prototype or __proto__" }],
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
  const issue = { rule: minimum.urn, path: [], message: `Cannot be checked, because ${operation} is not written yet`, unwritten: operation };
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

const rule = (name: string, severity: Rule["severity"] = "error"): Rule => ({ ...minimum, urn: `urn:acme:billing:rule:${name}`, severity, message: [name] });
const breaks = (name: string, severity?: Rule["severity"]) => ruleCheck(rule(name, severity), () => false, {}) as never;
const throwing = (name: string, error: Error) =>
  ruleCheck(
    rule(name),
    () => {
      throw error;
    },
    {},
  ) as never;
const required = ruleCheck({ ...minimum, urn: "urn:urn-smith:core:rule:required-properties", message: ["Must have ", { parameter: "properties" }] }, ({ properties, value }: { properties: string[]; value: object }) => properties.every((name) => Object.hasOwn(value, name)), { properties: ["id"] }) as never;

test("a parse gives each rule of a definition that the value breaks, in the order of the rules", () => {
  assert.deepEqual(issuesOf(string(breaks("one"), breaks("two"), ruleCheck(rule("kept"), () => true, {}), breaks("three")), "a"), ["/ one", "/ two", "/ three"]);
  const { ok, warnings } = parse(string(breaks("one"), breaks("soft", "warning")), "a");
  assert.deepEqual([ok, warnings.map(({ message }) => message)], [false, ["soft"]]);
  assert.throws(
    () => checkOrFail(Decimal.of("0"), "urn:acme:billing:operation:total", breaks("one"), breaks("two")),
    (error: unknown) => error instanceof Failure && error.reason === "one" && error.issues.length === 2,
  );
});

test("the rules of a definition wait for the definition that it narrows, for each part and for each required property", () => {
  const narrow = define<string>("urn:acme:billing:definition:narrow", define("urn:acme:billing:definition:wide", string(), breaks("wide")), breaks("narrow"));
  assert.deepEqual(issuesOf(narrow, "a"), ["/ wide"]);
  const holder = (...checks: never[]) => define<object>("urn:acme:billing:definition:holder", object({ id: string() }), ...checks);
  assert.deepEqual(issuesOf(holder(required, breaks("later")), {}), ["/id Must have id"]);
  assert.deepEqual(issuesOf(holder(breaks("one"), required), {}), ["/id Must have id"]);
  assert.deepEqual(issuesOf(holder(breaks("later"), required), { id: 1 }), ["/id Must be a string"]);
  assert.deepEqual(issuesOf(holder(throwing("early", new TypeError("a missing value")), required), {}), ["/id Must have id"]);
});

test("a check that throws a Failure breaks its rule too, and one with a different error counts only when no other rule broke", () => {
  const failure = new Failure("urn:acme:billing:operation:check", "no");
  assert.deepEqual(issuesOf(string(breaks("one"), throwing("two", failure)), "a"), ["/ one", "/ two"]);
  assert.deepEqual(issuesOf(string(breaks("one"), throwing("two", new TypeError("a bug")), breaks("three")), "a"), ["/ one", "/ three"]);
  assert.throws(() => parse(string(breaks("soft", "warning"), throwing("two", new TypeError("a bug"))), "a"), TypeError);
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
    issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: ["kids", 0, "kids", 0], message: "Must not contain itself" }],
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
    assert.deepEqual(issuesOf(object({ hours: string() }), value), ["/ Must be an object with the key hours"]);
    assert.deepEqual(issuesOf(unionByJsonType({ object: map(string(), string()) }), value), ["/ Must be an object"]);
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
  assert.deepEqual(issuesOf(json(), { a: [new Date(0), null] }), ["/a/0 Must be a boolean, a string, an object, an array or a number", "/a/1 Must be a boolean, a string, an object, an array or a number"]);
  assert.deepEqual(parse(json("decimal", "string"), 4), { ok: true, value: Decimal.of("4"), warnings: [] });
  assert.deepEqual(issuesOf(json("decimal", "string"), true), ["/ Must be a string or a number"]);
  assert.deepEqual(issuesOf(json("array"), {}), ["/ Must be an array"]);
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

test("a map keeps an entry whose key breaks only a warning rule, at each depth, and refuses one whose key breaks an error rule", () => {
  const code = (severity: Rule["severity"]) => define<string>("urn:acme:billing:definition:code", string(), ruleCheck(rule("short", severity), ({ value }: { value: string }) => value.length < 2, {}));
  const prices = { a: "1", long: "2", b: "3" };
  const [kept, refused] = [map(code("warning"), string()), map(code("error"), string())];
  const warning = { rule: "urn:acme:billing:rule:short", path: ["long"], message: 'Key "long": short' };
  assert.deepEqual(parse(kept, prices), { ok: true, value: prices, warnings: [warning] });
  assert.deepEqual(parse(refused, prices), { ok: false, issues: [warning], warnings: [] });
  const shelf = define<object>("urn:acme:billing:definition:shelf", object({ prices: kept }));
  for (const [schema, value] of [[shelf, { prices }], [list(shelf), [{ prices }]], [map(code("warning"), shelf), { first: { prices } }], [unionByTag("kind", { shelf }), { kind: "shelf", prices }], [unionByJsonType({ object: shelf }), { prices }]] as const) {
    const result = parse(schema, value);
    assert.deepEqual(result.ok && result.value, value);
  }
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

const chain = (levels: number, end: object = {}): object => {
  let value = end;
  for (let level = 1; level < levels; level += 1) value = { next: value };
  return value;
};

const link: Parameters<typeof parse>[0] = object({ next: lazy(() => link) });

test("a value with 500 levels parses, and one more level gives an issue at that level", () => {
  assert.equal(parse(link, chain(500)).ok, true);
  const refused = {
    ok: false,
    issues: [{ rule: "urn:urn-smith:core:rule:value-fits-type", path: Array.from({ length: 500 }, () => "next"), message: "Must have at most 500 levels of lists and objects" }],
    warnings: [],
  };
  for (const levels of [501, 3000, 100_000]) assert.deepEqual(parse(link, chain(levels)), refused, String(levels));
  assert.throws(() => parseOrFail(link, chain(3000), "urn:a:b:operation:c"), (error) => error instanceof Failure && error.issues.length === 1);
});

test("a deep value of a list, a map and any JSON gives an issue too", () => {
  const tree: Parameters<typeof parse>[0] = list(lazy(() => tree));
  const names: Parameters<typeof parse>[0] = map(string(), lazy(() => names));
  let nested: unknown[] = [];
  for (let level = 1; level < 501; level += 1) nested = [nested];
  assert.deepEqual(issuesOf(tree, nested).length, 1);
  assert.deepEqual(issuesOf(names, chain(501)).length, 1);
  assert.deepEqual(issuesOf(json(), chain(501)).length, 1);
  assert.deepEqual(issuesOf(json(), nested).length, 1);
});

test("a deep value that breaks its type gives the issues of its type", () => {
  assert.deepEqual(issuesOf(object({}), chain(501)), ["/next Must not be here, because the object has no keys"]);
});

const reasonOf = (run: () => unknown): string => {
  try {
    run();
  } catch (error) {
    if (error instanceof Failure) return error.reason;
    throw error;
  }
  return "";
};

test("a JSON number with an exponent beyond 10000 is refused at once", () => {
  for (const text of ["1e10001", "1e-10001", "1e100000000", "-2.5E+1000000000", "0e99999999999999999999"]) {
    const started = performance.now();
    assert.equal(reasonOf(() => readJson(`[${text}]`)), `${text} has an exponent beyond 10000`);
    assert.ok(performance.now() - started < 100, text);
  }
  assert.equal(String(readJson("1e10000")).length, 10001);
  assert.equal(String(readJson("1e-10000")).length, 10002);
});

test("JSON with too many levels to read is refused with a failure", () => {
  assert.equal(reasonOf(() => readJson(`${"[".repeat(100_000)}${"]".repeat(100_000)}`)), "the JSON has too many levels");
  assert.throws(() => readJson("["), SyntaxError);
});

test("a power with more than 10000 digits is refused before the work starts", () => {
  const pow = (base: string, exponent: number): Decimal => Decimal.of(base).pow(exponent);
  for (const [base, exponent] of [["7".repeat(1000), 10000], ["10", 10000], ["0.1", 10001], ["2", 33220], ["-3", 1e15]] as const) {
    const started = performance.now();
    assert.equal(reasonOf(() => pow(base, exponent)), "Decimal.pow: the power has more than 10000 digits");
    assert.ok(performance.now() - started < 100, base);
  }
  assert.equal(pow("10", 9999).toString().length, 10000);
  assert.equal(pow("2", 33219).toString().length, 10000);
  assert.equal(pow("0.1", 10000).scaleOf(), 10000);
  assert.equal(pow("-1", 1_000_001).toString(), "-1");
  assert.equal(pow("0", 1e9).toString(), "0");
  assert.equal(pow("1.5", 2).toString(), "2.25");
});

test("toFixed writes a decimal with exactly the given digits after the point, rounded by the given mode", () => {
  const fixed = (text: string, digits: number, mode: Mode = "half-even"): string => Decimal.of(text).toFixed(digits, mode);
  assert.equal(fixed("1.5", 2), "1.50");
  assert.equal(fixed("12", 2), "12.00");
  assert.equal(fixed("0", 2), "0.00");
  assert.equal(fixed("-0.05", 2), "-0.05");
  assert.equal(fixed("1.005", 2, "half-up"), "1.01");
  assert.equal(fixed("1.005", 2, "half-even"), "1.00");
  assert.equal(fixed("-1.005", 2, "floor"), "-1.01");
  assert.equal(fixed("-0.001", 2, "down"), "0.00");
  assert.equal(fixed("9.999", 2, "up"), "10.00");
  assert.equal(fixed("2.5", 0, "half-even"), "2");
  assert.equal(fixed("120", 0), "120");
});

test("a decimal drops 100000 zeros at its end at once", () => {
  const started = performance.now();
  assert.equal(Decimal.of(`1.${"0".repeat(100_000)}`).toString(), "1");
  assert.equal(Decimal.of(`-1.5${"0".repeat(100_000)}`).toString(), "-1.5");
  assert.ok(performance.now() - started < 500);
  assert.equal(Decimal.of("100.00").toString(), "100");
  assert.equal(Decimal.of("0.000").scaleOf(), 0);
});

const distinct: Rule = { urn: "urn:urn-smith:core:rule:distinct-items", severity: "error", message: ["Must not have an item two times"] };
const allDifferent = ({ value }: { value: string[] }): boolean => new Set(value).size === value.length;

test("a list with a repeated item gives one issue at the second copy, which names the index of the copy before it", () => {
  const schema = list(string(), ruleCheck(distinct, allDifferent, {}));
  const repeat = (second: number, first: number): string[] => [`/${String(second)} Must not have an item two times: this item is also at index ${String(first)}`];
  assert.deepEqual(issuesOf(schema, []), []);
  assert.deepEqual(issuesOf(schema, ["a", "b", "c"]), []);
  assert.deepEqual(issuesOf(schema, ["a", "a"]), repeat(1, 0));
  assert.deepEqual(issuesOf(schema, ["a", "b", "c", "b"]), repeat(3, 1));
  assert.deepEqual(issuesOf(schema, ["a", "b", "b", "a", "a"]), repeat(2, 1));
  assert.deepEqual(issuesOf(schema, ["a", "b", "c", "d", "a"]), repeat(4, 0));
  assert.deepEqual(issuesOf(object({ ids: schema }), { ids: ["a", "a"] }), ["/ids/1 Must not have an item two times: this item is also at index 0"]);
});

test("a schema that is built again at each parse keeps no memory of its own", () => {
  const schemaOf = () => decimal(ruleCheck(minimum, atLeast, { bound: Decimal.of("1") }));
  const expectedOf = (schema: ReturnType<typeof schemaOf>): unknown => schema["~run"]({ value: 0 }, {}).issues?.[0]?.expected;
  assert.equal(expectedOf(schemaOf()), expectedOf(schemaOf()));
  assert.deepEqual(issuesOf(schemaOf(), 0), ["/ Must be at least 1"]);
});

test("a Decimal that cannot be made or given names a rule that a contract has", () => {
  const operationOf = (run: () => unknown): string => {
    try {
      run();
    } catch (error) {
      if (error instanceof Failure) return error.operation;
    }
    return "";
  };
  const one = Decimal.of("1");
  const FITS = "urn:urn-smith:core:rule:value-fits-type";
  const RETURNS = "urn:urn-smith:scenario-checking:rule:implementation-returns";
  assert.deepEqual([() => Decimal.of("one"), () => Decimal.json("1e10001"), () => Decimal.json(`${"[".repeat(100_000)}${"]".repeat(100_000)}`)].map(operationOf), [FITS, FITS, FITS]);
  assert.deepEqual([() => one.divide(Decimal.of("0"), 0, "down"), () => Decimal.of("10").pow(10_001), () => one.negate().sqrt(0, "down")].map(operationOf), [RETURNS, RETURNS, RETURNS]);
});

test("Valibot and the standard schema entry of a definition check the same rules as a parse, and mark a refused value as not typed", () => {
  const least = ruleCheck<unknown>({ urn: "urn:acme:lamp:rule:least", message: ["Must be at least 1"], severity: "error" }, ({ value }: { value: Decimal }) => value.compare(Decimal.of("1")) >= 0, {});
  const schema = define<{ size: Decimal }>("urn:acme:lamp:definition:lamp", object({ size: define<Decimal>("urn:acme:lamp:definition:size", decimal(), least) }));
  const standard = (value: unknown): unknown => (schema["~standard"].validate(value) as { issues?: unknown[] }).issues?.length;
  assert.deepEqual([standard({ size: 1 }), standard({ size: 0 }), standard({ size: "x" }), standard({ other: 1 })], [undefined, 1, 1, 1]);
  assert.deepEqual([{ size: 1 }, { size: 0 }].map((value) => safeParse(schema, value)).map(({ success, typed }) => [success, typed]), [[true, true], [false, false]]);
  assert.deepEqual(parse(schema, { size: 0 }).ok, false);
});
