import type { implementation } from "../contracts/core.implementation.ts";
import type { Decimal } from "../contracts/runtime.ts";
import { hasFormat, lastDay } from "./second-formats.ts";
import { regexOf } from "./second-pattern.ts";
import * as time from "./second-time.ts";
import { civilOf, type TzSource } from "./tz-source.ts";
import { type Random, seeded } from "./value-generator.ts";

type Core = typeof implementation;
type AskCore = (core: Core, decimal: (text: string) => Decimal) => unknown;

interface Question {
  shown: string;
  core: AskCore;
  second: () => unknown;
}

const DAY = 86400;
const HOUR = 3600;

const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const between = (random: Random, low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

const TEXTS: Record<string, { seeds: string[]; alphabet: string[] }> = {
  date: { seeds: ["2024-02-29", "2023-02-28", "1900-02-28", "2000-12-31", "0000-12-31", "0001-01-01"], alphabet: [..."0123459-T "] },
  "date-time": { seeds: ["1985-04-12T23:20:50.52Z", "1996-12-19t16:39:57-08:00", "1990-12-31T23:59:60z"], alphabet: [..."0123569:.-+TtZz "] },
  time: { seeds: ["23:20:50+01:00", "00:00:00.123Z", "12:59:60-23:59"], alphabet: [..."0123569:.-+Zz "] },
  uuid: { seeds: ["f81d4fae-7dec-11d0-a765-00a0c91e6bf6", "F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6"], alphabet: [..."09afAFgG-"] },
  email: { seeds: ["user.name+tag@example.com", '"john doe"@example.com', '"a\\"@b"@c', "u@[192.168.0.1]", "u@[IPv6:2001:db8::1]", "u@[tag:x]"], alphabet: [...'ab.@"\\ []:-1', "é", "::"] },
  uri: { seeds: ["https://user@example.com:8080/a/b?c=d#e", "urn:urn-smith:core", "http://[2001:db8::7]/c=GB?one", "http://[v1.a:b]:80", "a:/b//c", "http://[::ffff:1.2.3.4]/%41"], alphabet: [..."ab:/?#[]@%1.v ^", "//", "::", "%4F"] },
};

const changed = (random: Random, text: string, alphabet: string[]): string => {
  const characters = [...text];
  for (let count = between(random, 0, 2); count > 0; count -= 1) characters.splice(between(random, 0, characters.length), between(random, 0, 1), ...(random() < 0.7 ? [pick(random, alphabet)] : []));
  return characters.join("");
};

const formatQuestion = (random: Random): Question => {
  const format = pick(random, Object.keys(TEXTS));
  const { seeds, alphabet } = TEXTS[format] ?? { seeds: [], alphabet: [] };
  const text = changed(random, pick(random, seeds), alphabet);
  return { shown: `${format} ${JSON.stringify(text)}`, core: (core) => core.standardFormatCheck({ value: text, format: format as never }), second: () => hasFormat(format, text) };
};

const ATOMS = ["a", "b", "B", ".", "\\.", "[ab]", "[^a]", "[a-c]", "\\p{Lu}", "\\P{L}", "[\\n.]", "\\n", "\\-", "[-a]", "[a^]", "^", "$", "😀"];
const SYNTAX = [..."()[]{}*+?|\\^$-,.0a", "{2}", "\\s", "\\p{L", "[^", "(?=", "{3,1}"];

const patternOf = (random: Random, depth: number): string => {
  const piece = (): string => {
    const atom = depth > 0 && random() < 0.4 ? `(${patternOf(random, depth - 1)})` : pick(random, ATOMS);
    return `${atom}${pick(random, ["", "", "", "*", "+", "?", "{2}", "{1,2}", "{0,}"])}`;
  };
  const sequence = (): string => Array.from({ length: between(random, 1, 3) }, piece).join("");
  return random() < 0.25 ? `${sequence()}|${sequence()}` : sequence();
};

const patternQuestion = (random: Random): Question => {
  const whole = patternOf(random, 2);
  const pattern = random() < 0.4 ? changed(random, whole, SYNTAX) : whole;
  const value = Array.from({ length: between(random, 0, 5) }, () => pick(random, ["a", "a", "b", "B", "c", ".", "\n", "\r", "^", "$", "-", "😀"])).join("");
  return { shown: `${pattern} ${JSON.stringify(value)}`, core: (core) => core.matchesPatternCheck({ value, pattern: pattern as never }), second: () => regexOf(pattern)?.test(value) };
};

const ZONES = new WeakMap<TzSource, string[]>();

const zonesOf = (tz: TzSource): string[] => {
  const zones = ZONES.get(tz) ?? tz.names().filter((name) => name !== "Factory");
  ZONES.set(tz, zones);
  return zones;
};

const placeOf = (tz: TzSource, random: Random): { zone: string; at: number } => {
  if (random() < 0.1) return { zone: pick(random, ["+00:00", "-05:30", "+23:59", "+24:00", "02:00", "Mars/Base", "utc", ""]), at: between(random, -62135596800, 253402300799) };
  const zone = pick(random, zonesOf(tz));
  const start = between(random, -4e9, 5e9);
  const [change = start] = time.changesIn((seconds) => tz.offsetAt(zone, seconds), start, start + 2 * 365 * DAY, 60 * DAY);
  return { zone, at: change + pick(random, [-DAY, -HOUR, -1800, -1, 0, 1, 1800, HOUR, DAY]) };
};

const fractionOf = (random: Random): string => pick(random, ["", "", ".5", ".000000001", ".999999999"]);

const localOf = (tz: TzSource, { zone, at }: { zone: string; at: number }): time.Parts => {
  const offset = zonesOf(tz).includes(zone) ? tz.offsetAt(zone, at - DAY) : 0;
  const local = at + offset;
  const days = Math.floor(local / DAY);
  const clock = local - days * DAY;
  return { ...civilOf(days), hour: Math.floor(clock / HOUR), minute: Math.floor((clock % HOUR) / 60), second: String(clock % 60) };
};

const instantQuestion = (name: "parts" | "formatTime") => (random: Random, tz: TzSource): Question => {
  const { zone, at } = placeOf(tz, random);
  const seconds = `${String(at)}${fractionOf(random)}`;
  return {
    shown: `${seconds} ${zone}`,
    core: (core, decimal) => core[name]({ at: { seconds: decimal(seconds) }, zone } as never),
    second: () => (name === "parts" ? time.partsOf(tz, seconds, zone) : time.formatTime(tz, seconds, zone)),
  };
};

const dateQuestion = (random: Random, tz: TzSource): Question => {
  const place = placeOf(tz, random);
  const { year, month, day } = localOf(tz, place);
  const text = changed(random, `${pad(year, 4)}-${pad(month)}-${pad(day)}`, random() < 0.8 ? [""] : ["0", "1", "-"]);
  return { shown: `${text} ${place.zone}`, core: (core) => core.date({ text, zone: place.zone as never }), second: () => ({ seconds: time.dateStart(tz, text, place.zone) }) };
};

const partsGiven = (tz: TzSource, random: Random) => {
  const place = placeOf(tz, random);
  const local = localOf(tz, place);
  const day = random() < 0.1 ? between(random, 28, 31) : Math.min(local.day, lastDay(local.year, local.month));
  const parts = { ...local, day, second: `${local.second}${fractionOf(random)}` };
  const input = (decimal: (text: string) => Decimal) => ({ parts: Object.fromEntries(Object.entries({ ...parts, weekday: 1, "day-of-year": 1 }).map(([key, value]) => [key, decimal(String(value))])), zone: place.zone });
  return { shown: `${JSON.stringify(parts)} ${place.zone}`, parts, zone: place.zone, input };
};

const fromPartsQuestion = (random: Random, tz: TzSource): Question => {
  const { shown, parts, zone, input } = partsGiven(tz, random);
  return { shown, core: (core, decimal) => core.fromParts(input(decimal) as never), second: () => ({ seconds: time.fromParts(tz, parts, zone) }) };
};

const resolveTimeQuestion = (random: Random, tz: TzSource): Question => {
  const { shown, parts, zone, input } = partsGiven(tz, random);
  const disambiguation = pick(random, ["earlier", "later", "compatible", "reject"]);
  return {
    shown: `${shown} ${disambiguation}`,
    core: (core, decimal) => core.resolveTime({ ...input(decimal), disambiguation } as never),
    second: () => time.resolveTime(tz, parts, zone, disambiguation),
  };
};

const offsetQuestion = (random: Random, tz: TzSource): Question => {
  const { zone, at } = placeOf(tz, random);
  const seconds = `${String(at)}${fractionOf(random)}`;
  return { shown: `${seconds} ${zone}`, core: (core, decimal) => core.offsetAt({ at: { seconds: decimal(seconds) }, zone } as never), second: () => ({ seconds: time.offsetOf(tz, seconds, zone) }) };
};

const timestampQuestion = (random: Random): Question => {
  const { seeds, alphabet } = TEXTS["date-time"] ?? { seeds: [], alphabet: [] };
  const text = changed(random, pick(random, [...seeds, "0001-01-01T00:00:00+00:01", "9999-12-31T23:59:59.999999999Z", "2024-02-29T00:00:00.1234567890+05:30"]), alphabet);
  return { shown: text, core: (core) => core.timestampOf({ text }), second: () => ({ seconds: time.timestampOf(text) }) };
};

const durationQuestion = (random: Random): Question => {
  const text = changed(random, pick(random, ["1h30m", "-90s", "1.5h", "2ms3ns", "+0.25us", "87660000h", "0.0000000005s"]), [..."0159.hmsun-+", "ms", "us", "ns"]);
  return { shown: text, core: (core) => core.durationOf({ text }), second: () => ({ seconds: time.durationOf(text) }) };
};

const DATES = ["0000-12-31", "0001-01-01", "0099-12-31", "1899-12-31", "1900-02-28", "2000-02-29", "2023-02-28", "2024-02-29", "2100-02-28", "9999-12-31"];

const dateText = (random: Random): string => {
  if (random() < 0.4) return changed(random, pick(random, DATES), random() < 0.8 ? [""] : ["0", "1", "-"]);
  const month = between(random, 1, 12);
  return `${pad(between(random, 0, 9999), 4)}-${pad(month)}-${pad(between(random, 1, random() < 0.1 ? 31 : 28))}`;
};

const daysBetweenQuestion = (random: Random): Question => {
  const [start, end] = [dateText(random), dateText(random)];
  return { shown: `${start} ${end}`, core: (core) => core.daysBetween({ start, end }).toString(), second: () => time.daysBetween(start, end) };
};

const addDaysQuestion = (random: Random): Question => {
  const date = dateText(random);
  const size = pick(random, [1, 1, 31, 366, 1461, 146097, 3652424, 9_000_000_000]);
  const days = `${String(between(random, -size, size))}${pick(random, ["", "", "", "", ".5"])}`;
  return { shown: `${date} ${days}`, core: (core, decimal) => core.addDays({ date, days: decimal(days) }), second: () => time.addDays(date, days) };
};

const addMonthsQuestion = (random: Random): Question => {
  const date = random() < 0.5 ? `${pad(between(random, 0, 9999), 4)}-${pad(pick(random, [1, 2, 3, 5, 8, 10, 12]))}-${String(pick(random, [28, 29, 30, 31]))}` : dateText(random);
  const size = pick(random, [1, 12, 13, 48, 1200, 119_999, 9_000_000_000]);
  const months = `${String(between(random, -size, size))}${pick(random, ["", "", "", "", ".5"])}`;
  const choice = pick(random, ["last-day", "first-of-next-month", "reject"] as const);
  return { shown: `${date} ${months} ${choice}`, core: (core, decimal) => core.addMonths({ date, months: decimal(months), "missing-day": choice }), second: () => time.addMonths(date, months, choice) };
};

const QUESTIONS = {
  matchesPatternCheck: patternQuestion,
  standardFormatCheck: formatQuestion,
  timestampOf: timestampQuestion,
  durationOf: durationQuestion,
  date: dateQuestion,
  daysBetween: daysBetweenQuestion,
  addDays: addDaysQuestion,
  addMonths: addMonthsQuestion,
  parts: instantQuestion("parts"),
  fromParts: fromPartsQuestion,
  resolveTime: resolveTimeQuestion,
  offsetAt: offsetQuestion,
  formatTime: instantQuestion("formatTime"),
} as const;

export type Checked = keyof typeof QUESTIONS;

export const CHECKED = Object.keys(QUESTIONS) as Checked[];

const shownOf = (answer: unknown): string => {
  const plain = JSON.stringify(answer, (_, value: unknown) => (typeof value === "number" ? String(value) : value));
  return answer === undefined || plain === "{}" ? "fails" : plain;
};

export interface CoreUnderTest {
  implementation: Core;
  decimal: (text: string) => Decimal;
  isFailure: (error: unknown) => boolean;
}

export const disagreements = (tz: TzSource, name: Checked, { implementation: core, decimal, isFailure }: CoreUnderTest, count: number, seed = ""): string[] => {
  const random = seeded(`${name}${seed}`);
  return Array.from({ length: count }, () => QUESTIONS[name](random, tz)).flatMap((question) => {
    let answer: unknown;
    try {
      answer = question.core(core, decimal);
    } catch (error) {
      if (!isFailure(error)) throw error;
    }
    const [first, second] = [shownOf(answer), shownOf(question.second())];
    return first === second ? [] : [`${name} ${question.shown}: the core gives ${first}, the second version gives ${second}`];
  });
};
