import { createHash } from "node:crypto";
import { type CoreImplementation, DurationSchema, type Timestamp, TimePartsSchema, TimestampSchema } from "./core.generated.ts";
import { CASE_FOLDS } from "./case-folding.generated.ts";
import { parseOrFail, Decimal, Failure, jsonType, valueOf } from "./runtime.ts";
import { requireTzVersion } from "./tz-version.ts";

export { TZ_VERSION } from "./tz-version.ts";

const OPERATION = "urn:urn-smith:core:operation:";

const fail = (name: string, reason: string): never => {
  throw new Failure(`${OPERATION}${name}`, reason);
};

const isRecord = (value: unknown): value is Record<string, unknown> => jsonType(value) === "object";

const same = (left: unknown, right: unknown): boolean => {
  if (left instanceof Decimal && right instanceof Decimal) return left.equals(right);
  if (Array.isArray(left) && Array.isArray(right)) return left.length === right.length && left.every((item, index) => same(item, right[index]));
  if (isRecord(left) && isRecord(right)) {
    const keys = Object.keys(left).filter((name) => left[name] !== undefined);
    return keys.length === Object.keys(right).filter((name) => right[name] !== undefined).length && keys.every((name) => same(left[name], right[name]));
  }
  return left === right;
};

const characterCount = (text: string): number => Array.from(text).length;

const whole = (value: Decimal): number => Number(value.units);

const entryCount = (map: object): number => Object.values(map).filter((value) => value !== undefined).length;

const iRegexp = (name: string, source: string): RegExp => {
  const text = source.replace(/\\.|\[(?:\\.|[^\]\\])*\]|\./gsu, (token) => (token === "." ? "[^\\n\\r]" : token));
  try {
    return new RegExp(`^(?:${text})$`, "u");
  } catch {
    return fail(name, `${source} is not an I-Regexp`);
  }
};

const SECOND = 1;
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

const validDate = (year: number, month: number, day: number): boolean => day <= daysFromCivil(year, month + 1, 1) - daysFromCivil(year, month, 1);

const DATE_ONLY = new RegExp(`^${DATE}$`);

const dateOf = (text: string): [number, number, number] | undefined => {
  const found = DATE_ONLY.exec(text);
  if (found === null) return undefined;
  const [year, month, day] = [Number(found[1]), Number(found[2]), Number(found[3])];
  return validDate(year, month, day) ? [year, month, day] : undefined;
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

const FIXED_ZONE = /^([+-])([01]\d|2[0-3]):([0-5]\d)$/;
const GMT = /^GMT([+-])(\d\d):(\d\d)(?::(\d\d))?$/;

const signed = (sign: string, hours: string, minutes: string, seconds: string): number => (sign === "-" ? -1 : 1) * (Number(hours) * HOUR + Number(minutes) * MINUTE + Number(seconds));

const fixedOffset = (text: string): number | undefined => {
  const found = FIXED_ZONE.exec(text);
  return found === null ? undefined : signed(found[1]!, found[2]!, found[3]!, "0");
};

const offsetsOf = (name: string, zone: string): ((seconds: number) => number) => {
  requireTzVersion(`${OPERATION}${name}`);
  const fixed = fixedOffset(zone);
  if (fixed !== undefined) return () => fixed;
  if (!/^[A-Za-z]/.test(zone)) return fail(name, `${zone} is not a zone`);
  let format: Intl.DateTimeFormat;
  try {
    format = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" });
  } catch {
    return fail(name, `${zone} is not a zone`);
  }
  return (seconds) => {
    const text = format.formatToParts(new Date(seconds * 1000)).find((part) => part.type === "timeZoneName")!.value;
    const [, sign, hours, minutes, rest = "0"] = GMT.exec(text)!;
    return signed(sign!, hours!, minutes!, rest);
  };
};

const ONE = Decimal.of("1");
const TEN = Decimal.of("10");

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

const two = (value: number): string => String(value).padStart(2, "0");

export const implementation: CoreImplementation = {
  caseFold: (input) => Array.from(input.text, (character) => CASE_FOLD.get(character.codePointAt(0)!) ?? character).join(""),
  sha256: (input) => createHash("sha256").update(input.text, "utf8").digest("hex"),
  timestampOf: (input) => {
    const found = DATE_TIME.exec(input.text);
    const date = dateOf(input.text.slice(0, 10));
    if (found === null || date === undefined) return fail("timestamp-of", `${input.text} is not an RFC 3339 date-time`);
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
    const date = dateOf(input.text);
    if (date === undefined) return fail("date", `${input.text} is not an RFC 3339 full-date`);
    const start = firstAtOrAfter(offsetAt, daysFromCivil(...date) * DAY);
    return parseOrFail(TimestampSchema, { seconds: Decimal.of(String(start)) }, `${OPERATION}date`);
  },
  parts: (input) => {
    const time = localOf("parts", input.at, input.zone);
    const dayOfYear = time.days - daysFromCivil(time.year, 1, 1) + 1;
    const numbers = { year: time.year, month: time.month, day: time.day, hour: time.hour, minute: time.minute, weekday: time.weekday, "day-of-year": dayOfYear };
    const parts = Object.fromEntries(Object.entries(numbers).map(([key, value]) => [key, Decimal.of(String(value))]));
    return parseOrFail(TimePartsSchema, { ...parts, second: Decimal.of(String(time.second)).add(time.fraction) }, `${OPERATION}parts`);
  },
  fromParts: (input) => {
    const offsetAt = offsetsOf("from-parts", input.zone);
    const { parts } = input;
    const [year, month, day, hour, minute] = [parts.year, parts.month, parts.day, parts.hour, parts.minute].map(whole) as [number, number, number, number, number];
    if (!validDate(year, month, day)) return fail("from-parts", `${String(year)}-${two(month)}-${two(day)} is not a date`);
    const [second, fraction] = split(parts.second);
    const instants = instantsAt(offsetAt, daysFromCivil(year, month, day) * DAY + hour * HOUR + minute * MINUTE + second);
    if (instants.length !== 1) return fail("from-parts", `the time does not happen exactly once in ${input.zone}`);
    return parseOrFail(TimestampSchema, { seconds: Decimal.of(String(instants[0])).add(fraction) }, `${OPERATION}from-parts`);
  },
  formatTime: (input) => {
    const time = localOf("format-time", input.at, input.zone);
    if (time.offset % MINUTE !== 0) return fail("format-time", `the offset of ${input.zone} has seconds then, which RFC 3339 cannot write`);
    const size = Math.abs(time.offset) / MINUTE;
    const offset = time.offset === 0 ? "Z" : `${String(time.offset).startsWith("-") ? "-" : "+"}${two(Math.floor(size / MINUTE))}:${two(size % MINUTE)}`;
    const fraction = time.fraction.toString().replace(/^0/, "");
    return `${String(time.year).padStart(4, "0")}-${two(time.month)}-${two(time.day)}T${two(time.hour)}:${two(time.minute)}:${two(time.second)}${fraction}${offset}`;
  },
  oneOfChoicesCheck: (input) => input.choices.some((choice) => same(choice, input.value)),
  atLeastBoundCheck: (input) => input.value.compare(input.bound) >= 0,
  moreThanBoundCheck: (input) => input.value.compare(input.bound) > 0,
  atMostBoundCheck: (input) => input.value.compare(input.bound) <= 0,
  lessThanBoundCheck: (input) => input.value.compare(input.bound) < 0,
  atMostFractionDigitsCheck: (input) => input.value.scaleOf() <= whole(input.digits),
  multipleOfFactorCheck: ({ value, factor }) => {
    const shift = TEN.pow(Math.max(value.scaleOf(), factor.scaleOf()));
    return value.multiply(shift).units % factor.multiply(shift).units === 0n;
  },
  atLeastCharactersCheck: (input) => characterCount(input.value) >= whole(input.count),
  atMostCharactersCheck: (input) => characterCount(input.value) <= whole(input.count),
  matchesPatternCheck: (input) => iRegexp("matches-pattern-check", input.pattern).test(input.value),
  standardFormatCheck: (input) => FORMATS[input.format]!(input.value),
  atLeastItemsCheck: (input) => input.value.length >= whole(input.count),
  atMostItemsCheck: (input) => input.value.length <= whole(input.count),
  distinctItemsCheck: (input) => input.value.every((item, index) => input.value.findIndex((other) => same(other, item)) === index),
  atLeastEntriesCheck: (input) => entryCount(input.value) >= whole(input.count),
  atMostEntriesCheck: (input) => entryCount(input.value) <= whole(input.count),
  requiredPropertiesCheck: (input) => input.properties.every((name) => valueOf(input.value, name) !== undefined),
};
