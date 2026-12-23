import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { differenceErrors, typeErrors } from "../gate.ts";
import * as core from "./core.generated.ts";
import { TZ_VERSION } from "./tz-version.ts";
import { UNICODE } from "./case-folding.generated.ts";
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
const SCRATCH = fileURLToPath(new URL("../../generated/", import.meta.url));

test("core.generated.ts, core-contract.generated.ts, contract-checking.generated.ts and scenario-checking.generated.ts are what the build writes for the own contracts", () => {
  assert.deepEqual(differenceErrors(), []);
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "core-"));
  try {
    for (const name of ["core.generated.ts", "core-contract.generated.ts", "contract-checking.generated.ts", "scenario-checking.generated.ts"]) writeFileSync(join(directory, name), "export {};\n");
    assert.deepEqual(differenceErrors(directory), [
      `${join(directory, "core.generated.ts")} differs from what the build writes`,
      `${join(directory, "core-contract.generated.ts")} differs from what the build writes`,
      `${join(directory, "contract-checking.generated.ts")} differs from what the build writes`,
      `${join(directory, "scenario-checking.generated.ts")} differs from what the build writes`,
    ]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the core's generated file, implementation file, case folding table and runtime type-check together", () => {
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "core-"));
  try {
    for (const name of ["core.generated.ts", "core.implementation.ts", "case-folding.generated.ts", "runtime.ts", "tz-version.ts"]) copyFileSync(join(HERE, name), join(directory, name));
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
  assert.equal(core.divide({ dividend: d("1"), divisor: d("3"), scale: d("2") as core.ResultScale, mode: "half-up" as core.RoundingMode }).toString(), "0.33");
  assert.equal(failure(() => core.divide({ dividend: d("1"), divisor: d("0"), scale: d("2") as core.ResultScale, mode: "down" as core.RoundingMode })), "urn:urn-smith:core:operation:divide");
  assert.equal(core.round({ value: d("2.5"), scale: d("0") as core.ResultScale, mode: "half-even" as core.RoundingMode }).toString(), "2");
  assert.equal(core.remainder({ left: d("-7"), right: d("2") }).toString(), "-1");
  assert.equal(core.power({ base: d("1.1"), exponent: d("2") as core.Exponent }).toString(), "1.21");
  assert.equal(core.squareRoot({ value: d("2"), scale: d("3") as core.ResultScale, mode: "down" as core.RoundingMode }).toString(), "1.414");
  for (const [value, scale, root] of [["3", "0", "2"], ["7", "2", "2.65"], ["2", "2", "1.41"], ["0.7", "1", "0.8"]] as const) {
    for (const mode of ["half-up", "half-even"]) assert.equal(core.squareRoot({ value: d(value), scale: d(scale) as core.ResultScale, mode: mode as core.RoundingMode }).toString(), root, `${value} ${mode}`);
  }
  assert.equal(core.scaleOf({ value: d("1.250") }).toString(), "2");
  assert.equal(core.toDecimal({ text: "-12.50" }).toString(), "-12.5");
  assert.equal(failure(() => core.toDecimal({ text: "1e3" })), "urn:urn-smith:core:operation:to-decimal");
  assert.equal(core.toString({ value: d("100.0") }), "100");
  assert.equal(core.absolute({ value: d("-3") }).toString(), "3");
});

test("equals compares by structure, and less-than orders strings by code point", () => {
  assert.equal(core.equals({ left: { a: d("1.0"), b: [d("2")] }, right: { b: [d("2")], a: d("1") } }), true);
  assert.equal(core.equals({ left: [d("1")], right: [d("1"), d("2")] }), false);
  assert.equal(core.lessThan({ left: d("-1"), right: d("0.5") }), true);
  assert.equal(core.lessThan({ left: "\u{FFFF}", right: "\u{10000}" }), true);
  assert.equal(core.lessThan({ left: "b", right: "a" }), false);
});

test("the text primitives work one code point at a time", () => {
  assert.equal(core.concatenate({ left: "a", right: "b" }), "ab");
  assert.deepEqual(core.codePoints({ text: "a😀b" }), ["a", "😀", "b"]);
  assert.equal(core.codePoint({ text: "😀" }).toString(), "128512");
  assert.equal(failure(() => core.codePoint({ text: "ab" })), "urn:urn-smith:core:operation:code-point");
  assert.equal(core.sha256({ text: "abc" }), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("starts-with, ends-with and contains-text give false for a part that does not fit in the text", () => {
  assert.equal(core.startsWith({ text: "ab", part: "abc" }), false);
  assert.equal(core.endsWith({ text: "ab", part: "zab" }), false);
  assert.equal(core.containsText({ text: "abc", part: "xyz1" }), false);
  assert.equal(core.containsText({ text: "abcdef", part: "zz" }), false);
  assert.equal(core.containsText({ text: "abcdef", part: "ef" }), true);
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
    ["uri", "urn:urn-smith:core", true],
    ["uri", "http://[2001:db8::7]/c=GB?objectClass?one", true],
    ["uri", "mailto:John.Doe@example.com", true],
    ["uri", "//example.com/a", false],
    ["uri", "http://exa mple.com", false],
  ];
  for (const [format, text, expected] of cases) assert.equal(has(format, text), expected, `${format} ${text}`);
});

test("the list and map primitives keep their order", () => {
  assert.equal(core.at({ list: list(["a", "b"]), index: d("1") }), "b");
  assert.equal(failure(() => core.at({ list: list(["a"]), index: d("1") })), "urn:urn-smith:core:operation:at");
  assert.equal(failure(() => core.at({ list: list(["a"]), index: d("0.5") })), "urn:urn-smith:core:operation:at");
  assert.deepEqual(core.append({ list: list([d("1")]), item: d("2") }).map(String), ["1", "2"]);
  assert.equal(core.reduce({ list: list([d("1"), d("2")]), start: d("10"), step: ({ item, total }) => core.add({ left: item, right: total }) }).toString(), "13");
  assert.equal(core.sum({ list: list([d("1"), d("2.5")]), of: ({ item }) => item }).toString(), "3.5");
  assert.deepEqual(core.filter({ list: list([d("1"), d("5")]), holds: ({ item }) => core.greaterThan({ left: item, right: d("2") }) }).map(String), ["5"]);
  const map = { b: d("2"), a: d("1") } as unknown as core.MapOf<Decimal>;
  assert.deepEqual(core.entries({ map }).map((entry) => entry.key), ["a", "b"]);
  assert.equal(core.hasKey({ map, key: "b" }), true);
  assert.equal(core.get({ map, key: "a" }).toString(), "1");
});

test("descendants walks child properties in pre-order, and reaches joins chains of links", () => {
  const tree = { name: "a", kids: [{ name: "b", kids: [{ name: "c" }] }, { name: "d", only: { name: "e" } }], more: { y: { name: "g" }, x: { name: "f" } } };
  const names = core.descendants({ root: tree, children: list(["kids", "only", "more"]), maps: list(["more"]) }).map((node) => node.name);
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
  assert.equal(failure(() => core.timestampOf({ text: "1990-12-31T23:59:60Z" })), "urn:urn-smith:core:operation:timestamp-of");
  assert.equal(failure(() => core.timestampOf({ text: "yesterday" })), "urn:urn-smith:core:operation:timestamp-of");
  assert.equal(core.durationOf({ text: "1h30m" }).seconds.toString(), "5400");
  assert.equal(core.durationOf({ text: "-90s" }).seconds.toString(), "-90");
  assert.equal(core.durationOf({ text: "1.5h" }).seconds.toString(), "5400");
  assert.equal(core.durationOf({ text: "2ms3ns" }).seconds.toString(), "0.002000003");
  assert.equal(failure(() => core.durationOf({ text: "5 days" })), "urn:urn-smith:core:operation:duration-of");
});

test("fail throws, and required-check backs the required rule", () => {
  assert.equal(failure(() => core.fail<string>({ because: "no" })), "urn:urn-smith:core:operation:fail");
  assert.equal(parse(core.TimestampSchema, {}).ok, false);
  assert.equal(parse(core.TimestampSchema, { seconds: 1 }).ok, true);
});

test("caseFold maps each code point by simple case folding from the pinned Unicode table", () => {
  assert.equal(UNICODE, "17.0.0");
  assert.equal(core.caseFold({ text: "ΣΑΣ ς" }), "σασ σ");
  assert.equal(core.caseFold({ text: "Straße ẞ" }), "straße ß");
  assert.equal(core.caseFold({ text: "\u212A İ" }), "k İ");
  assert.equal(core.caseFold({ text: "\u{10400}x" }), "\u{10428}x");
});

const at = (text: string): core.Timestamp => core.timestampOf({ text });
const zone = (text: string): core.Zone => text as core.Zone;
const numbers = (parts: core.TimeParts): string =>
  [parts.year, parts.month, parts.day, parts.hour, parts.minute, parts.second, parts.weekday, parts["day-of-year"]].map((part) => part.toString()).join(" ");
const time = (year: number, month: number, day: number, hour: number, minute: number, second: string): core.TimeParts =>
  ({ year: d(String(year)), month: d(String(month)), day: d(String(day)), hour: d(String(hour)), minute: d(String(minute)), second: d(second), weekday: d("1"), "day-of-year": d("1") }) as unknown as core.TimeParts;

test("the zone operations need the tz database version that the core pins", () => {
  assert.equal(TZ_VERSION, "2026c");
  assert.equal(process.versions.tz, TZ_VERSION);
  const found = Object.getOwnPropertyDescriptor(process.versions, "tz") as PropertyDescriptor;
  Object.defineProperty(process.versions, "tz", { ...found, value: "2000a" });
  try {
    assert.equal(failure(() => core.formatTime({ at: at("1970-01-01T00:00:00Z"), zone: zone("UTC") })), "urn:urn-smith:core:operation:format-time");
  } finally {
    Object.defineProperty(process.versions, "tz", found);
  }
});

test("parts reads the calendar date and clock time of an instant in a zone", () => {
  assert.equal(numbers(core.parts({ at: at("1970-01-01T00:00:01.5Z"), zone: zone("UTC") })), "1970 1 1 0 0 1.5 4 1");
  assert.equal(numbers(core.parts({ at: at("2026-03-29T01:30:00Z"), zone: zone("Europe/Paris") })), "2026 3 29 3 30 0 7 88");
  assert.equal(numbers(core.parts({ at: at("2024-12-31T20:00:00Z"), zone: zone("+05:30") })), "2025 1 1 1 30 0 3 1");
  assert.equal(numbers(core.parts({ at: at("0001-01-01T00:00:00Z"), zone: zone("UTC") })), "1 1 1 0 0 0 1 1");
  assert.equal(numbers(core.parts({ at: at("1900-01-01T00:00:00Z"), zone: zone("Europe/Paris") })), "1900 1 1 0 9 21 1 1");
  for (const name of ["Mars/Base", "+24:00", "02:00", ""]) {
    assert.equal(failure(() => core.parts({ at: at("1970-01-01T00:00:00Z"), zone: zone(name) })), "urn:urn-smith:core:operation:parts");
  }
});

test("from-parts builds an instant from a date and clock time, and fails on a time that is missing or twice", () => {
  const seconds = (parts: core.TimeParts, name: string): string => core.fromParts({ parts, zone: zone(name) }).seconds.toString();
  assert.equal(seconds(time(2026, 7, 1, 12, 0, "0"), "Europe/Paris"), at("2026-07-01T10:00:00Z").seconds.toString());
  assert.equal(seconds(time(9999, 12, 31, 23, 59, "59.999999999"), "UTC"), "253402300799.999999999");
  assert.equal(seconds(time(2026, 1, 1, 0, 0, "0"), "-05:30"), at("2026-01-01T05:30:00Z").seconds.toString());
  const back = core.parts({ at: at("2026-11-02T08:15:42.25Z"), zone: zone("America/New_York") });
  assert.equal(seconds(back, "America/New_York"), at("2026-11-02T08:15:42.25Z").seconds.toString());
  for (const parts of [time(2026, 3, 29, 2, 30, "0"), time(2026, 10, 25, 2, 30, "0"), time(2026, 4, 31, 12, 0, "0")]) {
    assert.equal(failure(() => core.fromParts({ parts, zone: zone("Europe/Paris") })), "urn:urn-smith:core:operation:from-parts");
  }
});

test("date gives the first instant of the day in the zone, even when midnight is skipped", () => {
  assert.equal(core.date({ text: "2026-03-29", zone: zone("Europe/Paris") }).seconds.toString(), at("2026-03-28T23:00:00Z").seconds.toString());
  assert.equal(core.date({ text: "2018-11-04", zone: zone("America/Sao_Paulo") }).seconds.toString(), at("2018-11-04T03:00:00Z").seconds.toString());
  assert.equal(core.date({ text: "1970-01-02", zone: zone("UTC") }).seconds.toString(), "86400");
  for (const text of ["2026-02-30", "2026-03-29T00:00:00Z", "26-03-29"]) {
    assert.equal(failure(() => core.date({ text, zone: zone("UTC") })), "urn:urn-smith:core:operation:date");
  }
});

test("format-time writes RFC 3339 with the zone's offset and only the fraction digits it needs", () => {
  const text = (stamp: string, name: string): string => core.formatTime({ at: at(stamp), zone: zone(name) });
  assert.equal(text("1970-01-01T00:00:00Z", "UTC"), "1970-01-01T00:00:00Z");
  assert.equal(text("2026-01-05T09:00:00Z", "Europe/London"), "2026-01-05T09:00:00Z");
  assert.equal(text("1970-01-01T00:00:01.5Z", "+05:30"), "1970-01-01T05:30:01.5+05:30");
  assert.equal(text("2026-07-01T10:00:00.000000001Z", "Europe/Paris"), "2026-07-01T12:00:00.000000001+02:00");
  assert.equal(text("2026-01-01T00:00:00Z", "-00:00"), "2026-01-01T00:00:00Z");
  assert.equal(text("2026-07-01T00:00:00Z", "America/St_Johns"), "2026-06-30T21:30:00-02:30");
  assert.equal(failure(() => text("1900-01-01T00:00:00Z", "Europe/Paris")), "urn:urn-smith:core:operation:format-time");
});
