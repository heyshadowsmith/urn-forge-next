import { type CoreImplementation, DurationSchema, ResolvedTimeSchema, type TimeParts, type Timestamp, TimePartsSchema, TimestampSchema } from "./core.generated.ts";
import { CASE_FOLDS } from "./case-folding.generated.ts";
import { matchesPattern } from "./i-regexp.ts";
import { parseOrFail, Decimal, Failure, jsonType, valueOf } from "./runtime.ts";
import { TIME_ZONES, UNKNOWN_ZONE } from "./time-zone-data.generated.ts";

export { TZ_VERSION } from "./tz-version.ts";

const OPERATION = "urn:urn-smith:core:operation:";

const fail = (name: string, reason: string): never => {
  throw new Failure(`${OPERATION}${name}`, reason);
};

const isRecord = (value: unknown): value is Record<string, unknown> => jsonType(value) === "object";

const keyOf = (value: unknown): string => {
  if (value instanceof Decimal) return value.toString();
  if (Array.isArray(value)) return `[${value.map(keyOf).join(",")}]`;
  if (!isRecord(value)) return JSON.stringify(value);
  const names = Object.keys(value).filter((name) => value[name] !== undefined);
  return `{${names.sort().map((name) => `${JSON.stringify(name)}:${keyOf(value[name])}`).join(",")}}`;
};

const characterCount = (text: string): number => Array.from(text).length;

const whole = (value: Decimal): number => Number(value.units);

const entryCount = (map: object): number => Object.values(map).filter((value) => value !== undefined).length;

const SECOND = 1;
const QUARTER = 900;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const daysFromCivil = (year: number, month: number, day: number): number => {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getTime() / (DAY * 1000);
};

const DATE = "(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])";
const OFFSET = "([Zz]|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)";
const TIME = `([01]\\d|2[0-3]):([0-5]\\d):([0-5]\\d|60)(\\.\\d+)?${OFFSET}`;
const DATE_TIME = new RegExp(`^${DATE}[Tt]${TIME}$`);

const validDate = (year: number, month: number, day: number): boolean => year >= 1 && day <= daysFromCivil(year, month + 1, 1) - daysFromCivil(year, month, 1);

const DATE_ONLY = new RegExp(`^${DATE}$`);

const dateOf = (text: string): [number, number, number] | undefined => {
  const found = DATE_ONLY.exec(text);
  if (found === null) return undefined;
  const [year, month, day] = [Number(found[1]), Number(found[2]), Number(found[3])];
  return validDate(year, month, day) ? [year, month, day] : undefined;
};

const dayOf = (name: string, text: string): number => {
  const date = dateOf(text);
  return date === undefined ? fail(name, `${text} is not a date from 0001-01-01 to 9999-12-31`) : daysFromCivil(...date);
};

const datePart = (text: string): boolean => dateOf(text) !== undefined;

const HEX = "[0-9A-Fa-f]";
const H16 = `${HEX}{1,4}`;
const OCTET = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const IPV4 = `${OCTET}(?:\\.${OCTET}){3}`;
const LS32 = `(?:${H16}:${H16}|${IPV4})`;
const IPV6 = `(?:${[
  `(?:${H16}:){6}${LS32}`,
  `::(?:${H16}:){5}${LS32}`,
  `(?:${H16})?::(?:${H16}:){4}${LS32}`,
  `(?:(?:${H16}:){0,1}${H16})?::(?:${H16}:){3}${LS32}`,
  `(?:(?:${H16}:){0,2}${H16})?::(?:${H16}:){2}${LS32}`,
  `(?:(?:${H16}:){0,3}${H16})?::${H16}:${LS32}`,
  `(?:(?:${H16}:){0,4}${H16})?::${LS32}`,
  `(?:(?:${H16}:){0,5}${H16})?::${H16}`,
  `(?:(?:${H16}:){0,6}${H16})?::`,
].join("|")})`;

const UNRESERVED = "A-Za-z0-9\\-._~";
const SUB_DELIMS = "!$&'()*+,;=";
const PCT = `%${HEX}{2}`;
const PCHAR = `(?:[${UNRESERVED}${SUB_DELIMS}:@]|${PCT})`;
const SEGMENT = `${PCHAR}*`;
const SEGMENT_NZ = `${PCHAR}+`;
const AUTHORITY = `(?:(?:[${UNRESERVED}${SUB_DELIMS}:]|${PCT})*@)?(?:\\[(?:${IPV6}|v${HEX}+\\.[${UNRESERVED}${SUB_DELIMS}:]+)\\]|${IPV4}|(?:[${UNRESERVED}${SUB_DELIMS}]|${PCT})*)(?::\\d*)?`;
const HIER = `(?://${AUTHORITY}(?:/${SEGMENT})*|/(?:${SEGMENT_NZ}(?:/${SEGMENT})*)?|${SEGMENT_NZ}(?:/${SEGMENT})*|)`;
const URI = `[A-Za-z][A-Za-z0-9+\\-.]*:${HIER}(?:\\?(?:${PCHAR}|[/?])*)?(?:#(?:${PCHAR}|[/?])*)?`;

const ATOM = "[A-Za-z0-9!#$%&'*+\\-/=?^_`{|}~]+";
const QUOTED = '"(?:[\\x20\\x21\\x23-\\x5B\\x5D-\\x7E]|\\\\[\\x20-\\x7E])*"';
const LDH = "[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?";
const SNUM = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const LITERAL = `\\[(?:${SNUM}(?:\\.${SNUM}){3}|IPv6:${IPV6}|${LDH}:[\\x21-\\x5A\\x5E-\\x7E]+)\\]`;
const EMAIL = `(?:${ATOM}(?:\\.${ATOM})*|${QUOTED})@(?:${LDH}(?:\\.${LDH})*|${LITERAL})`;

const FORMATS: Record<string, (text: string) => boolean> = {
  date: datePart,
  "date-time": (text) => DATE_TIME.test(text) && datePart(text.slice(0, 10)),
  time: (text) => new RegExp(`^${TIME}$`).test(text),
  uuid: (text) => new RegExp(`^${HEX}{8}-${HEX}{4}-${HEX}{4}-${HEX}{4}-${HEX}{12}$`).test(text),
  email: (text) => new RegExp(`^${EMAIL}$`).test(text),
  uri: (text) => new RegExp(`^${URI}$`).test(text),
};

const UNITS: Record<string, string> = { h: String(HOUR), m: String(MINUTE), s: String(SECOND), ms: "0.001", us: "0.000001", ns: "0.000000001" };

const CASE_FOLD = new Map(
  CASE_FOLDS.trim()
    .split("\n")
    .map((line) => line.split(" ").map((point) => Number.parseInt(point, 16)))
    .map(([from, to]) => [from!, String.fromCodePoint(to!)] as const),
);

const civilFromDays = (days: number): [number, number, number, number] => {
  const date = new Date(days * DAY * 1000);
  return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), ((date.getUTCDay() + 6) % 7) + 1];
};

const [FIRST_DAY, LAST_DAY] = [daysFromCivil(1, 1, 1), daysFromCivil(9999, 12, 31)];

const MISSING_DAY = ["last-day", "first-of-next-month", "reject"];

const dateText = (days: number): string => {
  const [year, month, day] = civilFromDays(days);
  return `${String(year).padStart(4, "0")}-${two(month)}-${two(day)}`;
};

const FIXED_ZONE = /^([+-])([01]\d|2[0-3]):([0-5]\d)$/;

const fixedOffset = (text: string): number | undefined => {
  const found = FIXED_ZONE.exec(text);
  return found === null ? undefined : (found[1] === "-" ? -1 : 1) * (Number(found[2]) * HOUR + Number(found[3]) * MINUTE);
};

type OffsetAt = (seconds: number) => number;

const ZONE_LINES = new Map(
  TIME_ZONES.trim()
    .split("\n")
    .flatMap((line) => {
      const [names, ...rest] = line.split("|");
      return names!.split(" ").map((name) => [name.toLowerCase(), rest] as const);
    }),
);
const ZONE_OFFSETS = new Map<string, OffsetAt>();

const DIGITS = 36;

const changesIn = (offsets: number[], steps: string): { at: number; offset: number }[] => {
  let at = 0;
  return [...steps.matchAll(/(\.?)(-?\w+)(\w)/g)].map(([, exact, step, index]) => {
    at += Number.parseInt(step!, DIGITS) * (exact === "." ? SECOND : QUARTER);
    return { at, offset: offsets[Number.parseInt(index!, DIGITS)]! };
  });
};

const yearlyChange = (rule: string): ((year: number) => { at: number; offset: number }) => {
  const [month, week, weekday, time, before, offset] = rule.split(" ").map(Number) as [number, number, number, number, number, number];
  return (year) => {
    const [first, next] = [Date.UTC(year, month, 1), Date.UTC(year, month + 1, 1)].map((start) => start / 1000 / DAY) as [number, number];
    const day = first + ((weekday + 7 - civilFromDays(first)[3]) % 7) + 7 * (week - 1);
    return { at: (day < next ? day : day - 7) * DAY + time - before, offset };
  };
};

const offsetAtOf = ([offsetTexts, steps, rules]: string[]): OffsetAt => {
  const offsets = offsetTexts!.split(" ").map(Number);
  const changes = changesIn(offsets, steps!);
  const yearly = rules === "" ? [] : rules!.split(",").map(yearlyChange);
  return (seconds) => {
    const index = changes.findLastIndex(({ at }) => at <= seconds);
    if (yearly.length === 0 || index < changes.length - 1) return changes[index]?.offset ?? offsets[0]!;
    const [year] = civilFromDays(Math.floor(seconds / DAY));
    const found = yearly.map((change) => change(year));
    return (found.findLast(({ at }) => at <= seconds) ?? found.at(-1)!).offset;
  };
};

const offsetsOf = (name: string, zone: string): OffsetAt => {
  const fixed = fixedOffset(zone);
  if (fixed !== undefined) return () => fixed;
  const key = zone.toLowerCase();
  const line = ZONE_LINES.get(key);
  if (line === undefined) return fail(name, `${zone} ${UNKNOWN_ZONE}`);
  const offsetAt = ZONE_OFFSETS.get(key) ?? offsetAtOf(line);
  ZONE_OFFSETS.set(key, offsetAt);
  return offsetAt;
};

const two = (value: number): string => String(value).padStart(2, "0");

const ONE = Decimal.of("1");

const split = (seconds: Decimal): [number, Decimal] => {
  const floor = seconds.divide(ONE, 0, "floor");
  return [Number(floor.units), seconds.add(floor.negate())];
};

const localOf = (name: string, at: Timestamp, zone: string) => {
  const offsetAt = offsetsOf(name, zone);
  const [whole, fraction] = split(at.seconds);
  const offset = offsetAt(whole);
  const local = whole + offset;
  const days = Math.floor(local / DAY);
  const clock = local - days * DAY;
  const [year, month, day, weekday] = civilFromDays(days);
  return { year, month, day, weekday, hour: Math.floor(clock / HOUR), minute: Math.floor((clock % HOUR) / MINUTE), second: clock % MINUTE, fraction, days, offset };
};

const nearOffsets = (offsetAt: (seconds: number) => number, local: number): number[] => [...new Set([offsetAt(local - DAY), offsetAt(local), offsetAt(local + DAY)])];

const instantsAt = (offsetAt: (seconds: number) => number, local: number): number[] =>
  nearOffsets(offsetAt, local)
    .map((offset) => local - offset)
    .filter((instant) => instant + offsetAt(instant) === local);

const firstAtOrAfter = (offsetAt: (seconds: number) => number, local: number): number => {
  const offsets = nearOffsets(offsetAt, local);
  let [low, high] = [local - Math.max(...offsets), local - Math.min(...offsets)];
  const early = (instant: number): boolean => instant + offsetAt(instant) < local;
  while (early(low)) {
    const middle = Math.floor((low + high) / 2);
    if (early(middle)) low = middle + SECOND;
    else high = middle;
  }
  return low;
};

const localTimeOf = (name: string, { parts, zone }: { parts: TimeParts; zone: string }) => {
  const offsetAt = offsetsOf(name, zone);
  const [year, month, day, hour, minute] = [parts.year, parts.month, parts.day, parts.hour, parts.minute].map(whole) as [number, number, number, number, number];
  if (!validDate(year, month, day)) return fail(name, `${String(year)}-${two(month)}-${two(day)} is not a date`);
  const [second, fraction] = split(parts.second);
  const local = daysFromCivil(year, month, day) * DAY + hour * HOUR + minute * MINUTE + second;
  return { offsetAt, local, fraction, instants: instantsAt(offsetAt, local) };
};

const skippedInstants = (offsetAt: OffsetAt, local: number): number[] => {
  const change = firstAtOrAfter(offsetAt, local);
  return [change - SECOND, change].map((instant) => local - offsetAt(instant));
};

const ROUNDS = `
428a2f98 71374491 b5c0fbcf e9b5dba5 3956c25b 59f111f1 923f82a4 ab1c5ed5 d807aa98 12835b01 243185be 550c7dc3 72be5d74 80deb1fe 9bdc06a7 c19bf174
e49b69c1 efbe4786 0fc19dc6 240ca1cc 2de92c6f 4a7484aa 5cb0a9dc 76f988da 983e5152 a831c66d b00327c8 bf597fc7 c6e00bf3 d5a79147 06ca6351 14292967
27b70a85 2e1b2138 4d2c6dfc 53380d13 650a7354 766a0abb 81c2c92e 92722c85 a2bfe8a1 a81a664b c24b8b70 c76c51a3 d192e819 d6990624 f40e3585 106aa070
19a4c116 1e376c08 2748774c 34b0bcb5 391c0cb3 4ed8aa4a 5b9cca4f 682e6ff3 748f82ee 78a5636f 84c87814 8cc70208 90befffa a4506ceb bef9a3f7 c67178f2
`
  .trim()
  .split(/\s/)
  .map((word) => Number.parseInt(word, 16));
const HASH_START = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const BLOCK = 64;

const turned = (word: number, ...bits: number[]): number => bits.reduce((sum, bit) => sum ^ ((word >>> bit) | (word << (32 - bit))), 0);

const paddedBytes = (text: string): number[] => {
  const bytes = [...encodeURIComponent(text).matchAll(/%(..)|./g)].map(([shown, code]) => (code === undefined ? shown.charCodeAt(0) : Number.parseInt(code, 16)));
  const zeros = (BLOCK - ((bytes.length + 9) % BLOCK)) % BLOCK;
  const size = (bytes.length * 8).toString(16).padStart(16, "0");
  return [...bytes, 0x80, ...Array.from({ length: zeros }, () => 0), ...[...size.matchAll(/../g)].map(([byte]) => Number.parseInt(byte, 16))];
};

const hashOfBlock = (hash: number[], block: number[]): number[] => {
  const words = Array.from({ length: BLOCK / 4 }, (_, index) => block.slice(4 * index).slice(0, 4).reduce((word, byte) => (word << 8) | byte));
  let [a, b, c, d, e, f, g, h] = hash as [number, number, number, number, number, number, number, number];
  for (const [index, round] of ROUNDS.entries()) {
    if (index >= words.length) {
      const [early, late] = [words[index - 15]!, words[index - 2]!];
      words.push((words[index - 16]! + (turned(early, 7, 18) ^ (early >>> 3)) + words[index - 7]! + (turned(late, 17, 19) ^ (late >>> 10))) | 0);
    }
    const first = (h + turned(e, 6, 11, 25) + ((e & f) ^ (~e & g)) + round + words[index]!) | 0;
    const second = turned(a, 2, 13, 22) + ((a & b) ^ (a & c) ^ (b & c));
    [a, b, c, d, e, f, g, h] = [(first + second) | 0, a, b, c, (d + first) | 0, e, f, g];
  }
  return [a, b, c, d, e, f, g, h].map((word, index) => (word + hash[index]!) | 0);
};

const sha256Of = (text: string): string => {
  const bytes = paddedBytes(text);
  let hash = HASH_START;
  for (let start = 0; start < bytes.length; start += BLOCK) hash = hashOfBlock(hash, bytes.slice(start, start + BLOCK));
  return hash.map((word) => (word >>> 0).toString(16).padStart(8, "0")).join("");
};

export const implementation: CoreImplementation = {
  caseFold: (input) => Array.from(input.text, (character) => CASE_FOLD.get(character.codePointAt(0)!) ?? character).join(""),
  sha256: (input) => sha256Of(input.text),
  timestampOf: (input) => {
    const found = DATE_TIME.exec(input.text);
    const date = dateOf(input.text.slice(0, 10));
    if (found === null || date === undefined) return fail("timestamp-of", `${input.text} is not an RFC 3339 date-time in the years 0001 to 9999`);
    if (found[6] === "60") return fail("timestamp-of", "a leap second has no timestamp");
    const shift = /^[Zz]$/.test(found[8]!) ? 0 : fixedOffset(found[8]!)!;
    const seconds = daysFromCivil(...date) * DAY + Number(found[4]) * HOUR + Number(found[5]) * MINUTE + Number(found[6]) - shift;
    return parseOrFail(TimestampSchema, { seconds: Decimal.of(String(seconds)).add(Decimal.of(`0${found[7] ?? ""}`)) }, `${OPERATION}timestamp-of`);
  },
  durationOf: (input) => {
    const found = /^([+-]?)((?:\d+(?:\.\d+)?(?:h|ms|us|ns|m|s))+)$/.exec(input.text);
    if (found === null) return fail("duration-of", `${input.text} is not a duration`);
    const total = [...found[2]!.matchAll(/(\d+(?:\.\d+)?)(h|ms|us|ns|m|s)/g)].reduce((sum, [, amount, unit]) => sum.add(Decimal.of(amount!).multiply(Decimal.of(UNITS[unit!]!))), Decimal.of("0"));
    return parseOrFail(DurationSchema, { seconds: found[1] === "-" ? total.negate() : total }, `${OPERATION}duration-of`);
  },
  date: (input) => {
    const offsetAt = offsetsOf("date", input.zone);
    const start = firstAtOrAfter(offsetAt, dayOf("date", input.text) * DAY);
    return parseOrFail(TimestampSchema, { seconds: Decimal.of(String(start)) }, `${OPERATION}date`);
  },
  daysBetween: (input) => Decimal.of(String(dayOf("days-between", input.end) - dayOf("days-between", input.start))),
  addDays: (input) => {
    const start = dayOf("add-days", input.date);
    if (input.days.scaleOf() > 0) return fail("add-days", `${input.days.toString()} is not a whole number of days`);
    const day = start + whole(input.days);
    if (day < FIRST_DAY || day > LAST_DAY) return fail("add-days", `${input.date} and ${input.days.toString()} days give a date outside the years 0001 to 9999`);
    return dateText(day);
  },
  addMonths: ({ date, months, "missing-day": missing }) => {
    const [year, month, day] = dateOf(date) ?? fail("add-months", `${date} is not a date from 0001-01-01 to 9999-12-31`);
    if (months.scaleOf() > 0) return fail("add-months", `${months.toString()} is not a whole number of months`);
    if (!MISSING_DAY.includes(missing)) return fail("add-months", `${missing} is not last-day, first-of-next-month or reject`);
    const index = month + whole(months);
    const next = daysFromCivil(year, index + 1, 1);
    const wanted = daysFromCivil(year, index, 1) + day - 1;
    if (wanted >= next && missing === "reject") return fail("add-months", `${date} and ${months.toString()} months give a day that the month does not have`);
    const found = wanted < next ? wanted : missing === "last-day" ? next - 1 : next;
    if (Number.isNaN(found) || found < FIRST_DAY || found > LAST_DAY) return fail("add-months", `${date} and ${months.toString()} months give a date outside the years 0001 to 9999`);
    return dateText(found);
  },
  parts: (input) => {
    const time = localOf("parts", input.at, input.zone);
    const dayOfYear = time.days - daysFromCivil(time.year, 1, 1) + 1;
    const numbers = { year: time.year, month: time.month, day: time.day, hour: time.hour, minute: time.minute, weekday: time.weekday, "day-of-year": dayOfYear };
    const parts = Object.fromEntries(Object.entries(numbers).map(([key, value]) => [key, Decimal.of(String(value))]));
    return parseOrFail(TimePartsSchema, { ...parts, second: Decimal.of(String(time.second)).add(time.fraction) }, `${OPERATION}parts`);
  },
  fromParts: (input) => {
    const { instants, fraction } = localTimeOf("from-parts", input);
    if (instants.length !== 1) return fail("from-parts", `the time does not happen exactly once in ${input.zone}`);
    return parseOrFail(TimestampSchema, { seconds: Decimal.of(String(instants[0])).add(fraction) }, `${OPERATION}from-parts`);
  },
  resolveTime: (input) => {
    const { offsetAt, local, fraction, instants } = localTimeOf("resolve-time", input);
    const status = instants.length === 1 ? "normal" : instants.length === 0 ? "skipped" : "repeated";
    if (status !== "normal" && input.disambiguation === "reject") return fail("resolve-time", `the time is ${status} in ${input.zone}`);
    const found = status === "skipped" ? skippedInstants(offsetAt, local) : instants;
    const later = input.disambiguation === "later" || (input.disambiguation === "compatible" && status === "skipped");
    const seconds = later ? Math.max(...found) : Math.min(...found);
    return parseOrFail(ResolvedTimeSchema, { at: { seconds: Decimal.of(String(seconds)).add(fraction) }, status }, `${OPERATION}resolve-time`);
  },
  offsetAt: (input) => {
    const offsetAt = offsetsOf("offset-at", input.zone);
    return parseOrFail(DurationSchema, { seconds: Decimal.of(String(offsetAt(split(input.at.seconds)[0]))) }, `${OPERATION}offset-at`);
  },
  formatTime: (input) => {
    const time = localOf("format-time", input.at, input.zone);
    if (time.offset % MINUTE !== 0) return fail("format-time", `the offset of ${input.zone} has seconds then, which RFC 3339 cannot write`);
    const size = Math.abs(time.offset) / MINUTE;
    const offset = time.offset === 0 ? "Z" : `${String(time.offset).startsWith("-") ? "-" : "+"}${two(Math.floor(size / MINUTE))}:${two(size % MINUTE)}`;
    const fraction = time.fraction.toString().replace(/^0/, "");
    return `${String(time.year).padStart(4, "0")}-${two(time.month)}-${two(time.day)}T${two(time.hour)}:${two(time.minute)}:${two(time.second)}${fraction}${offset}`;
  },
  oneOfChoicesCheck: (input) => input.choices.some((choice) => keyOf(choice) === keyOf(input.value)),
  atLeastBoundCheck: (input) => input.value.compare(input.bound) >= 0,
  moreThanBoundCheck: (input) => input.value.compare(input.bound) > 0,
  atMostBoundCheck: (input) => input.value.compare(input.bound) <= 0,
  lessThanBoundCheck: (input) => input.value.compare(input.bound) < 0,
  atMostFractionDigitsCheck: (input) => input.value.scaleOf() <= whole(input.digits),
  multipleOfFactorCheck: ({ value, factor }) => {
    const shift = Decimal.of(`1${"0".repeat(Math.max(value.scaleOf(), factor.scaleOf()))}`);
    return value.multiply(shift).units % factor.multiply(shift).units === 0n;
  },
  atLeastCharactersCheck: (input) => characterCount(input.value) >= whole(input.count),
  atMostCharactersCheck: (input) => characterCount(input.value) <= whole(input.count),
  matchesPatternCheck: (input) => matchesPattern(input.pattern, input.value) ?? fail("matches-pattern-check", `${input.pattern} is not an I-Regexp`),
  standardFormatCheck: (input) => FORMATS[input.format]!(input.value),
  atLeastItemsCheck: (input) => input.value.length >= whole(input.count),
  atMostItemsCheck: (input) => input.value.length <= whole(input.count),
  distinctItemsCheck: (input) => new Set(input.value.map(keyOf)).size === input.value.length,
  atLeastEntriesCheck: (input) => entryCount(input.value) >= whole(input.count),
  atMostEntriesCheck: (input) => entryCount(input.value) <= whole(input.count),
  requiredPropertiesCheck: (input) => input.properties.every((name) => valueOf(input.value, name) !== undefined),
};
