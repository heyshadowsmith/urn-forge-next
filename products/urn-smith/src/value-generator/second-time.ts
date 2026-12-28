import { hasFormat, lastDay } from "./second-formats.ts";
import { civilOf, daysOf, type TzSource, weekdayOf } from "./tz-source.ts";

export interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: string;
}

const NANOS = 1_000_000_000n;
const HOUR = 3600;
const DAY = 24 * HOUR;
const STEP = 900;
const FIRST = -62_135_596_800n * NANOS;
const LAST = 253_402_300_800n * NANOS - 1n;
const LONGEST = 315_576_000_000n * NANOS;
const UNITS: [string, bigint][] = [["ms", 1_000_000n], ["us", 1000n], ["ns", 1n], ["h", 3600n * NANOS], ["m", 60n * NANOS], ["s", NANOS]];

const nanosOf = (text: string): bigint | undefined => {
  const [whole = "", fraction = ""] = text.replace("-", "").split(".");
  if (/[^0]/.test(fraction.slice(9))) return undefined;
  const size = BigInt(whole) * NANOS + BigInt(fraction.slice(0, 9).padEnd(9, "0"));
  return text.startsWith("-") ? -size : size;
};

const textOf = (nanos: bigint): string => {
  const size = nanos < 0n ? -nanos : nanos;
  const fraction = String(size % NANOS).padStart(9, "0").replace(/0+$/, "");
  return `${nanos < 0n ? "-" : ""}${String(size / NANOS)}${fraction === "" ? "" : `.${fraction}`}`;
};

const instant = (nanos: bigint): string | undefined => (nanos < FIRST || nanos > LAST ? undefined : textOf(nanos));

const fixed = (zone: string): number | undefined => {
  if (!hasFormat("time", `00:00:00${zone}`) || zone.length !== 6) return undefined;
  const size = Number(zone.slice(1, 3)) * HOUR + Number(zone.slice(4)) * 60;
  return zone.startsWith("-") ? -size : size;
};

const NAMES = new WeakMap<TzSource, Map<string, string>>();

const nameIn = (tz: TzSource, zone: string): string | undefined => {
  const names = NAMES.get(tz) ?? new Map(tz.names().map((name) => [name.toLowerCase(), name]));
  NAMES.set(tz, names);
  return names.get(zone.toLowerCase());
};

const offsetIn = (tz: TzSource, zone: string): ((seconds: number) => number) | undefined => {
  const offset = fixed(zone);
  if (offset !== undefined) return () => offset;
  const name = nameIn(tz, zone);
  return name === undefined ? undefined : (seconds) => tz.offsetAt(name, seconds);
};

export const changesIn = (offsetAt: (seconds: number) => number, from: number, to: number, step: number): number[] => {
  const found: number[] = [];
  for (let start = from; start < to; start += step) {
    let [low, high] = [start, start + step];
    if (offsetAt(low) === offsetAt(high)) continue;
    while (high - low > 1) {
      const middle = low + Math.floor((high - low) / 2);
      if (offsetAt(middle) === offsetAt(low)) low = middle;
      else high = middle;
    }
    found.push(high);
  }
  return found;
};

export const timestampOf = (text: string): string | undefined => {
  if (!hasFormat("date-time", text) || text.slice(17, 19) === "60") return undefined;
  const zulu = /z$/i.test(text);
  const clock = nanosOf(text.slice(17, zulu ? -1 : -6));
  if (clock === undefined) return undefined;
  const days = daysOf(Number(text.slice(0, 4)), Number(text.slice(5, 7)), Number(text.slice(8, 10)));
  const minutes = Number(text.slice(11, 13)) * 60 + Number(text.slice(14, 16));
  const offset = zulu ? 0 : (fixed(text.slice(-6)) ?? 0);
  return instant(BigInt(days * DAY + minutes * 60 - offset) * NANOS + clock);
};

export const durationOf = (text: string): string | undefined => {
  let rest = /^[+-]/.test(text) ? text.slice(1) : text;
  if (rest === "") return undefined;
  let [top, bottom] = [0n, 1n];
  while (rest !== "") {
    const amount = [...rest].findIndex((character) => !"0123456789.".includes(character));
    const unit = UNITS.find(([name]) => rest.startsWith(name, amount));
    const [whole = "", ...fractions] = rest.slice(0, amount).split(".");
    if (amount < 1 || unit === undefined || whole === "" || fractions.length > 1 || fractions[0] === "") return undefined;
    const scale = 10n ** BigInt((fractions[0] ?? "").length);
    top = top * scale + BigInt(whole + (fractions[0] ?? "")) * unit[1] * bottom;
    bottom *= scale;
    rest = rest.slice(amount + unit[0].length);
  }
  if (top % bottom !== 0n || top / bottom > LONGEST) return undefined;
  return textOf(text.startsWith("-") ? -(top / bottom) : top / bottom);
};

export const dateStart = (tz: TzSource, text: string, zone: string): string | undefined => {
  const offsetAt = offsetIn(tz, zone);
  if (offsetAt === undefined || !hasFormat("date", text)) return undefined;
  const midnight = daysOf(Number(text.slice(0, 4)), Number(text.slice(5, 7)), Number(text.slice(8))) * DAY;
  const changes = changesIn(offsetAt, midnight - 2 * DAY, midnight + 2 * DAY, STEP);
  const starts = [midnight - 2 * DAY, ...changes].flatMap((start) => [start, midnight - offsetAt(start)]);
  const first = Math.min(...starts.filter((start) => start + offsetAt(start) >= midnight));
  return instant(BigInt(first) * NANOS);
};

const localOf = (tz: TzSource, at: string, zone: string): { local: bigint; offset: number } | undefined => {
  const offsetAt = offsetIn(tz, zone);
  const nanos = nanosOf(at);
  if (offsetAt === undefined || nanos === undefined) return undefined;
  const offset = offsetAt(Number((nanos - (((nanos % NANOS) + NANOS) % NANOS)) / NANOS));
  return { local: nanos + BigInt(offset) * NANOS, offset };
};

export const partsOf = (tz: TzSource, at: string, zone: string): (Parts & { weekday: number; "day-of-year": number }) | undefined => {
  const found = localOf(tz, at, zone);
  if (found === undefined) return undefined;
  const long = BigInt(DAY) * NANOS;
  const clock = ((found.local % long) + long) % long;
  const days = Number((found.local - clock) / long);
  const { year, month, day } = civilOf(days);
  if (year < 1 || year > 9999) return undefined;
  const minutes = Number(clock / (60n * NANOS));
  const earlier = Array.from({ length: month - 1 }, (_, index) => lastDay(year, index + 1)).reduce((sum, count) => sum + count, 0);
  return { year, month, day, hour: Math.floor(minutes / 60), minute: minutes % 60, second: textOf(clock % (60n * NANOS)), weekday: weekdayOf(days) || 7, "day-of-year": earlier + day };
};

const clockTime = (tz: TzSource, { year, month, day, hour, minute, second }: Parts, zone: string) => {
  const offsetAt = offsetIn(tz, zone);
  const clock = nanosOf(second);
  if (offsetAt === undefined || clock === undefined || day > lastDay(year, month)) return undefined;
  const local = daysOf(year, month, day) * DAY + hour * HOUR + minute * 60 + Number(clock / NANOS);
  const offsets = new Set(Array.from({ length: 4 * 96 + 1 }, (_, index) => offsetAt(local - 2 * DAY + index * STEP)));
  const starts = [...offsets].map((offset) => local - offset).filter((start) => start + offsetAt(start) === local);
  return { offsetAt, local, starts: starts.sort((one, other) => one - other), shown: (start: number) => instant(BigInt(start) * NANOS + (clock % NANOS)) };
};

export const fromParts = (tz: TzSource, parts: Parts, zone: string): string | undefined => {
  const time = clockTime(tz, parts, zone);
  const [first, ...others] = time?.starts ?? [];
  return first === undefined || others.length > 0 ? undefined : time?.shown(first);
};

export const resolveTime = (tz: TzSource, parts: Parts, zone: string, choice: string): { at: { seconds: string }; status: string } | undefined => {
  const time = clockTime(tz, parts, zone);
  if (time === undefined) return undefined;
  const { offsetAt, local, starts } = time;
  const gap = changesIn(offsetAt, local - 2 * DAY, local + 2 * DAY, STEP).find((change) => change + offsetAt(change - 1) <= local && local < change + offsetAt(change));
  const status = gap !== undefined && starts.length === 0 ? "skipped" : starts.length > 1 ? "repeated" : "normal";
  const [before, after] = gap !== undefined && status === "skipped" ? [local - offsetAt(gap), local - offsetAt(gap - 1)] : [starts[0]!, starts.at(-1)!];
  const picks: Record<string, number | undefined> = { earlier: before, later: after, compatible: status === "skipped" ? after : before, reject: status === "normal" ? before : undefined };
  const picked = picks[choice];
  const seconds = picked === undefined ? undefined : time.shown(picked);
  return seconds === undefined ? undefined : { at: { seconds }, status };
};

export const offsetOf = (tz: TzSource, at: string, zone: string): string | undefined => {
  const found = localOf(tz, at, zone);
  return found === undefined ? undefined : String(found.offset);
};

export const formatTime = (tz: TzSource, at: string, zone: string): string | undefined => {
  const parts = partsOf(tz, at, zone);
  const offset = localOf(tz, at, zone)?.offset ?? 0;
  if (parts === undefined || offset % 60 !== 0) return undefined;
  const pad = (value: number, length = 2): string => String(value).padStart(length, "0");
  const [whole = "", fraction] = parts.second.split(".");
  const size = Math.abs(offset) / 60;
  const shown = offset === 0 ? "Z" : `${offset < 0 ? "-" : "+"}${pad(Math.floor(size / 60))}:${pad(size % 60)}`;
  return `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}:${whole.padStart(2, "0")}${fraction === undefined ? "" : `.${fraction}`}${shown}`;
};

const dayIn = (text: string): number | undefined => (hasFormat("date", text) ? daysOf(Number(text.slice(0, 4)), Number(text.slice(5, 7)), Number(text.slice(8))) : undefined);

export const daysBetween = (first: string, second: string): string | undefined => {
  const [start, end] = [dayIn(first), dayIn(second)];
  return start === undefined || end === undefined ? undefined : String(end - start);
};

export const addDays = (text: string, days: string): string | undefined => {
  const start = dayIn(text);
  if (start === undefined || days.includes(".") || Math.abs(Number(days)) > 4_000_000) return undefined;
  const { year, month, day } = civilOf(start + Number(days));
  if (year < 1 || year > 9999) return undefined;
  return [String(year).padStart(4, "0"), String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
};

export const addMonths = (text: string, months: string, choice: string): string | undefined => {
  if (dayIn(text) === undefined || months.includes(".") || Math.abs(Number(months)) > 200_000) return undefined;
  const [year, month, day] = [Number(text.slice(0, 4)), Number(text.slice(5, 7)), Number(text.slice(8))];
  const count = year * 12 + month - 1 + Number(months);
  const shown = (total: number, date: number): string | undefined => {
    const wanted = Math.floor(total / 12);
    return wanted < 1 || wanted > 9999 ? undefined : [String(wanted).padStart(4, "0"), String(total - wanted * 12 + 1).padStart(2, "0"), String(date).padStart(2, "0")].join("-");
  };
  const same = shown(count, day);
  if (same === undefined || hasFormat("date", same)) return same;
  if (choice === "reject") return undefined;
  if (choice === "first-of-next-month") return shown(count + 1, 1);
  return [30, 29, 28].map((date) => shown(count, date)).find((date) => date !== undefined && hasFormat("date", date));
};
