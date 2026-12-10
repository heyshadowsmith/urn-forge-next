import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { coreDriftErrors, typeErrors } from "../../gate.ts";
import * as core from "./core.gen.ts";
import { Decimal, Failure, parse } from "./runtime.ts";

const d = (text: string): Decimal => Decimal.of(text);
const list = <T>(items: T[]) => items as core.ListOf<T>;

const failure = (run: () => unknown): string => {
  try {
    run();
  } catch (error) {
    if (error instanceof Failure) return error.operation;
    throw error;
  }
  return "";
};

const HERE = fileURLToPath(new URL(".", import.meta.url));
const SCRATCH = fileURLToPath(new URL("../../../generated/", import.meta.url));

test("core.gen.ts is what the emitter writes for the core contract", () => {
  assert.deepEqual(coreDriftErrors(), []);
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "core-"));
  try {
    writeFileSync(join(directory, "core.gen.ts"), "export {};\n");
    assert.deepEqual(coreDriftErrors(directory), [`${join(directory, "core.gen.ts")} differs from what the build writes`]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the core's gen file, hand file and runtime type-check together", () => {
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "core-"));
  try {
    for (const name of ["core.gen.ts", "core.core.ts", "runtime.ts"]) copyFileSync(join(HERE, name), join(directory, name));
    assert.deepEqual(typeErrors(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the decimal primitives are exact, and the compiled ones build on them", () => {
  assert.equal(core.add({ left: d("0.1"), right: d("0.2") }).toString(), "0.3");
  assert.equal(core.subtract({ left: d("1"), right: d("0.25") }).toString(), "0.75");
  assert.equal(core.multiply({ left: d("1.5"), right: d("-2") }).toString(), "-3");
  assert.equal(core.negate({ value: d("2") }).toString(), "-2");
  assert.equal(core.div({ dividend: d("1"), divisor: d("3"), scale: d("2") as core.ResultScale, mode: "half-up" as core.RoundingMode }).toString(), "0.33");
  assert.equal(failure(() => core.div({ dividend: d("1"), divisor: d("0"), scale: d("2") as core.ResultScale, mode: "down" as core.RoundingMode })), "urn:urn-forge:core:operation:div");
  assert.equal(core.round({ value: d("2.5"), scale: d("0") as core.ResultScale, mode: "half-even" as core.RoundingMode }).toString(), "2");
  assert.equal(core.remainder({ left: d("-7"), right: d("2") }).toString(), "-1");
  assert.equal(core.pow({ base: d("1.1"), exponent: d("2") as core.Exponent }).toString(), "1.21");
  assert.equal(core.sqrt({ value: d("2"), scale: d("3") as core.ResultScale, mode: "down" as core.RoundingMode }).toString(), "1.414");
  assert.equal(core.scaleOf({ value: d("1.250") }).toString(), "2");
  assert.equal(core.toDecimal({ text: "-12.50" }).toString(), "-12.5");
  assert.equal(failure(() => core.toDecimal({ text: "1e3" })), "urn:urn-forge:core:operation:to-decimal");
  assert.equal(core.toString({ value: d("100.0") }), "100");
  assert.equal(core.abs({ value: d("-3") }).toString(), "3");
});

test("equals compares by structure, and less-than orders strings by code point", () => {
  assert.equal(core.equals({ left: { a: d("1.0"), b: [d("2")] }, right: { b: [d("2")], a: d("1") } }), true);
  assert.equal(core.equals({ left: [d("1")], right: [d("1"), d("2")] }), false);
  assert.equal(core.lessThan({ left: d("-1"), right: d("0.5") }), true);
  assert.equal(core.lessThan({ left: "\u{FFFF}", right: "\u{10000}" }), true);
  assert.equal(core.lessThan({ left: "b", right: "a" }), false);
});

test("the text primitives work one code point at a time", () => {
  assert.equal(core.concat({ left: "a", right: "b" }), "ab");
  assert.deepEqual(core.characters({ text: "a😀b" }), ["a", "😀", "b"]);
  assert.equal(core.codePoint({ text: "😀" }).toString(), "128512");
  assert.equal(failure(() => core.codePoint({ text: "ab" })), "urn:urn-forge:core:operation:code-point");
  assert.equal(core.sha256({ text: "abc" }), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("matches reads an I-Regexp, where a dot never matches a line break", () => {
  const matches = (regex: string, text: string): boolean => core.matches({ regex: regex as core.Regex, text });
  assert.equal(matches("[a-z]+", "abc"), true);
  assert.equal(matches("[a-z]+", "abc1"), false);
  assert.equal(matches("a.c", "a\nc"), false);
  assert.equal(matches("a.c", "a😀c"), true);
  assert.equal(matches("\\p{Lu}+", "ÀB"), true);
  assert.equal(matches("ab|cd", "cd"), true);
});

test("has-format checks each format by the grammar of its RFC", () => {
  const has = (format: string, text: string): boolean => core.hasFormat({ format: format as core.FormatName, text });
  const cases: [string, string, boolean][] = [
    ["date", "2024-02-29", true],
    ["date", "2023-02-29", false],
    ["date", "2024-13-01", false],
    ["date-time", "1985-04-12T23:20:50.52Z", true],
    ["date-time", "1996-12-19t16:39:57-08:00", true],
    ["date-time", "1990-12-31T23:59:60Z", true],
    ["date-time", "1990-12-31 23:59:59Z", false],
    ["time", "23:20:50+01:00", true],
    ["time", "24:00:00Z", false],
    ["uuid", "f81d4fae-7dec-11d0-a765-00a0c91e6bf6", true],
    ["uuid", "F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6", true],
    ["uuid", "f81d4fae7dec11d0a76500a0c91e6bf6", false],
    ["email", "user.name+tag@example.com", true],
    ["email", '"john doe"@example.com', true],
    ["email", "user@[192.168.0.1]", true],
    ["email", "user@[IPv6:2001:db8::1]", true],
    ["email", "user@-example.com", false],
    ["email", ".user@example.com", false],
    ["uri", "https://user@example.com:8080/a/b?c=d#e", true],
    ["uri", "urn:urn-forge:core", true],
    ["uri", "http://[2001:db8::7]/c=GB?objectClass?one", true],
    ["uri", "mailto:John.Doe@example.com", true],
    ["uri", "//example.com/a", false],
    ["uri", "http://exa mple.com", false],
  ];
  for (const [format, text, expected] of cases) assert.equal(has(format, text), expected, `${format} ${text}`);
});

test("the list and map primitives keep their order", () => {
  assert.equal(core.at({ list: list(["a", "b"]), index: d("1") }), "b");
  assert.equal(failure(() => core.at({ list: list(["a"]), index: d("1") })), "urn:urn-forge:core:operation:at");
  assert.equal(failure(() => core.at({ list: list(["a"]), index: d("0.5") })), "urn:urn-forge:core:operation:at");
  assert.deepEqual(core.append({ list: list([d("1")]), item: d("2") }).map(String), ["1", "2"]);
  assert.equal(core.reduce({ list: list([d("1"), d("2")]), start: d("10"), step: ({ item, total }) => core.add({ left: item, right: total }) }).toString(), "13");
  assert.equal(core.sum({ list: list([d("1"), d("2.5")]), of: ({ item }) => item }).toString(), "3.5");
  assert.deepEqual(core.filter({ list: list([d("1"), d("5")]), holds: ({ item }) => core.greaterThan({ left: item, right: d("2") }) }).map(String), ["5"]);
  const map = { b: d("2"), a: d("1") } as core.MapOf<Decimal>;
  assert.deepEqual(core.entries({ map }).map((entry) => entry.key), ["a", "b"]);
  assert.equal(core.hasKey({ map, key: "b" }), true);
  assert.equal(core.get({ map, key: "a" }).toString(), "1");
});

test("descendants walks child properties in pre-order, and reaches joins chains of links", () => {
  const tree = { name: "a", kids: [{ name: "b", kids: [{ name: "c" }] }, { name: "d", only: { name: "e" } }], more: { y: { name: "g" }, x: { name: "f" } } };
  const names = core.descendants({ root: tree, children: list(["kids", "only", "more"]) }, ["more"]).map((node) => node.name);
  assert.deepEqual(names, ["a", "b", "c", "d", "e", "f", "g"]);
  const links = list([
    { up: "b", down: "c" },
    { up: "a", down: "b" },
    { up: "c", down: "a" },
  ]);
  const pairs = core.reaches({ links, from: ({ item }) => item.up, to: ({ item }) => item.down }).map((link) => `${link.from}>${link.to}`);
  assert.deepEqual(pairs, ["a>a", "a>b", "a>c", "b>a", "b>b", "b>c", "c>a", "c>b", "c>c"]);
});

test("timestamp-of and duration-of read exact seconds", () => {
  assert.equal(core.timestampOf({ text: "1970-01-01T00:00:01.5Z" }).seconds.toString(), "1.5");
  assert.equal(core.timestampOf({ text: "1985-04-12T23:20:50.52+01:00" }).seconds.toString(), "482192450.52");
  assert.equal(core.timestampOf({ text: "0001-01-01T00:00:00Z" }).seconds.toString(), "-62135596800");
  assert.equal(failure(() => core.timestampOf({ text: "1990-12-31T23:59:60Z" })), "urn:urn-forge:core:operation:timestamp-of");
  assert.equal(failure(() => core.timestampOf({ text: "yesterday" })), "urn:urn-forge:core:operation:timestamp-of");
  assert.equal(core.durationOf({ text: "1h30m" }).seconds.toString(), "5400");
  assert.equal(core.durationOf({ text: "-90s" }).seconds.toString(), "-90");
  assert.equal(core.durationOf({ text: "1.5h" }).seconds.toString(), "5400");
  assert.equal(core.durationOf({ text: "2ms3ns" }).seconds.toString(), "0.002000003");
  assert.equal(failure(() => core.durationOf({ text: "5 days" })), "urn:urn-forge:core:operation:duration-of");
});

test("fail throws, required-check backs the required rule, and the parts left for later say so", () => {
  assert.equal(failure(() => core.fail<string>({ because: "no" })), "urn:urn-forge:core:operation:fail");
  assert.equal(parse(core.TimestampSchema, {}).ok, false);
  assert.equal(parse(core.TimestampSchema, { seconds: 1 }).ok, true);
  for (const run of [() => core.fold({ text: "A" }), () => core.parts({ at: core.timestampOf({ text: "1970-01-01T00:00:00Z" }), zone: "UTC" as core.Zone })]) {
    assert.notEqual(failure(run), "");
  }
});
