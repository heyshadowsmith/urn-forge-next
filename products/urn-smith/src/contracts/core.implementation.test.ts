import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NO_TIME_ZONE_DATA } from "../emit/typescript/time-zone-use.ts";
import { differenceErrors, typeErrors } from "../shell/gate.ts";
import * as core from "./core.generated.ts";
import type { CoreImplementation } from "./core.generated.ts";
import { UNICODE } from "./case-folding.generated.ts";
import type * as Runtime from "./runtime.ts";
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
const FILES = ["core.generated.ts", "core.implementation.ts", "case-folding.generated.ts", "i-regexp.ts", "runtime.ts", "time-zone-data.generated.ts", "tz-version.ts"];

test("core.generated.ts, core-contract.generated.ts, contract-checking.generated.ts, scenario-checking.generated.ts and command-line.generated.ts are what the build writes for the own contracts", () => {
  assert.deepEqual(differenceErrors(), []);
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "core-"));
  try {
    for (const name of ["core.generated.ts", "core-contract.generated.ts", "contract-checking.generated.ts", "scenario-checking.generated.ts", "command-line.generated.ts"]) writeFileSync(join(directory, name), "export {};\n");
    assert.deepEqual(differenceErrors(directory), [
      `${join(directory, "core.generated.ts")} differs from what the build writes`,
      `${join(directory, "core-contract.generated.ts")} differs from what the build writes`,
      `${join(directory, "contract-checking.generated.ts")} differs from what the build writes`,
      `${join(directory, "scenario-checking.generated.ts")} differs from what the build writes`,
      `${join(directory, "command-line.generated.ts")} differs from what the build writes`,
    ]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the core's generated file, implementation file, case folding table and runtime type-check together", () => {
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "core-"));
  try {
    for (const name of FILES) copyFileSync(join(HERE, name), join(directory, name));
    assert.deepEqual(typeErrors(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("distinct-items-check and one-of-choices-check compare by structure", () => {
  const first = { a: d("1.0"), b: [d("2")] };
  const second = { b: [d("2")], a: d("1") };
  assert.equal(core.distinctItemsCheck({ value: list([first, second]) as core.ListOf<unknown> }), false);
  assert.equal(core.distinctItemsCheck({ value: list([[d("1")], [d("1"), d("2")]]) }), true);
  assert.equal(core.oneOfChoicesCheck({ value: d("38"), choices: list([d("40"), d("38.0")]) as unknown as core.Choices<Decimal> }), true);
});

test("sha256 gives the digest in lowercase hex digits", () => {
  assert.equal(core.sha256({ text: "abc" }), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("sha256 gives the digests of node:crypto for texts of each length around the size of a block", () => {
  for (let length = 0; length <= 130; length += 1) {
    const text = "a%é€😀".repeat(length).slice(0, length).toWellFormed();
    assert.equal(core.sha256({ text }), createHash("sha256").update(text, "utf8").digest("hex"), String(length));
  }
});

test("matches-pattern-check reads an I-Regexp, where a dot never matches a line break", () => {
  const matches = (regex: string, text: string): boolean => core.matchesPatternCheck({ value: text, pattern: regex as core.Regex });
  assert.equal(matches("[a-z]+", "abc"), true);
  assert.equal(matches("[a-z]+", "abc1"), false);
  assert.equal(matches("a.c", "a\nc"), false);
  assert.equal(matches("a.c", "a😀c"), true);
  assert.equal(matches("\\p{Lu}+", "ÀB"), true);
  assert.equal(matches("ab|cd", "cd"), true);
});

test("standard-format-check checks each format by the grammar of its RFC", () => {
  const has = (format: string, text: string): boolean => core.standardFormatCheck({ value: text, format: format as core.FormatName });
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

test("required-properties-check backs the rule required-properties", () => {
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

test("the zone operations read their own time zone data, not the data of the machine", () => {
  const found = Object.getOwnPropertyDescriptor(globalThis, "process") as PropertyDescriptor;
  const format = Intl.DateTimeFormat;
  Object.defineProperty(globalThis, "process", { value: undefined, configurable: true });
  Object.defineProperty(Intl, "DateTimeFormat", { value: undefined, configurable: true, writable: true });
  const texts: string[] = [];
  try {
    texts.push(core.formatTime({ at: at("2026-07-01T00:00:00Z"), zone: zone("Asia/Tokyo") }));
  } finally {
    Object.defineProperty(globalThis, "process", found);
    Object.defineProperty(Intl, "DateTimeFormat", { value: format, configurable: true, writable: true });
  }
  assert.deepEqual(texts, ["2026-07-01T09:00:00+09:00"]);
});

test("a folder with no time zone data takes UTC and a fixed offset, and tells how to get the data for a named zone", async () => {
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "zones-"));
  try {
    for (const name of FILES) copyFileSync(join(HERE, name), join(directory, name));
    writeFileSync(join(directory, "time-zone-data.generated.ts"), NO_TIME_ZONE_DATA);
    const { implementation } = (await import(pathToFileURL(join(directory, "core.implementation.ts")).href)) as { implementation: CoreImplementation };
    const { Decimal: Local } = (await import(pathToFileURL(join(directory, "runtime.ts")).href)) as typeof Runtime;
    const start = { seconds: Local.of("0") } as unknown as core.Timestamp;
    assert.equal(implementation.formatTime({ at: start, zone: zone("+02:00") }), "1970-01-01T02:00:00+02:00");
    assert.equal(implementation.formatTime({ at: start, zone: zone("UTC") }), "1970-01-01T00:00:00Z");
    assert.throws(() => implementation.formatTime({ at: start, zone: zone("Asia/Tokyo") }), /Asia\/Tokyo needs the time zone data, which this folder does not have; .* run urn-smith generate code again/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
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

const resolved = (parts: core.TimeParts, name: string, disambiguation: string): string => {
  const found = core.resolveTime({ parts, zone: zone(name), disambiguation: disambiguation as core.Disambiguation });
  return `${core.formatTime({ at: found.at, zone: zone(name) })} ${found.status}`;
};

test("resolve-time gives the instant of a skipped time by the choice, and tells that it is skipped", () => {
  const given = (disambiguation: string): string => resolved(time(2027, 3, 28, 2, 30, "0.5"), "Europe/Prague", disambiguation);
  assert.equal(given("earlier"), "2027-03-28T01:30:00.5+01:00 skipped");
  assert.equal(given("later"), "2027-03-28T03:30:00.5+02:00 skipped");
  assert.equal(given("compatible"), "2027-03-28T03:30:00.5+02:00 skipped");
  assert.equal(failure(() => given("reject")), "urn:urn-smith:core:operation:resolve-time");
});

test("resolve-time gives the instant of a repeated time by the choice, and tells that it is repeated", () => {
  const given = (disambiguation: string): string => resolved(time(2027, 10, 31, 2, 30, "0"), "Europe/Prague", disambiguation);
  assert.equal(given("earlier"), "2027-10-31T02:30:00+02:00 repeated");
  assert.equal(given("later"), "2027-10-31T02:30:00+01:00 repeated");
  assert.equal(given("compatible"), "2027-10-31T02:30:00+02:00 repeated");
  assert.equal(failure(() => given("reject")), "urn:urn-smith:core:operation:resolve-time");
});

test("resolve-time gives the one instant of a normal time for each choice, and fails on a day that does not exist", () => {
  for (const choice of ["earlier", "later", "compatible", "reject"]) {
    assert.equal(resolved(time(2027, 3, 28, 3, 0, "0"), "Europe/Prague", choice), "2027-03-28T03:00:00+02:00 normal");
    assert.equal(failure(() => resolved(time(2027, 2, 29, 3, 0, "0"), "Europe/Prague", choice)), "urn:urn-smith:core:operation:resolve-time");
  }
});

test("resolve-time moves a time in the day that Samoa skipped by one whole day", () => {
  assert.equal(resolved(time(2011, 12, 30, 12, 0, "0"), "Pacific/Apia", "earlier"), "2011-12-29T12:00:00-10:00 skipped");
  assert.equal(resolved(time(2011, 12, 30, 12, 0, "0"), "Pacific/Apia", "later"), "2011-12-31T12:00:00+14:00 skipped");
});

test("offset-at gives the offset of a zone at an instant, on each side of a change of the clocks", () => {
  const offset = (text: string, name: string): string => core.offsetAt({ at: at(text), zone: zone(name) }).seconds.toString();
  assert.equal(offset("2027-03-28T00:59:59.999Z", "Europe/Prague"), "3600");
  assert.equal(offset("2027-03-28T01:00:00Z", "Europe/Prague"), "7200");
  assert.equal(offset("2027-01-01T00:00:00Z", "-05:30"), "-19800");
  assert.equal(offset("1900-01-01T00:00:00Z", "Europe/Paris"), "561");
  assert.equal(failure(() => offset("2027-01-01T00:00:00Z", "Mars/Base")), "urn:urn-smith:core:operation:offset-at");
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

test("multiple-of-factor-check takes the smallest number that JSON can give", () => {
  const smallest = Decimal.json("1e-10000") as core.Factor;
  assert.equal(core.multipleOfFactorCheck({ value: smallest, factor: smallest }), true);
  assert.equal(core.multipleOfFactorCheck({ value: smallest, factor: d("0.5") as core.Factor }), false);
});
