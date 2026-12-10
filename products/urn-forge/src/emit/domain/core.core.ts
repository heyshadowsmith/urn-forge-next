import { createHash } from "node:crypto";
import { type CoreCore, DurationSchema, type Entry, type Link, type ListOf, type Timestamp, TimePartsSchema, TimestampSchema } from "./core.gen.ts";
import { FOLDS } from "./fold.gen.ts";
import { cast, Decimal, Failure, type Mode } from "./runtime.ts";

export const TZ = "2026c";

const OPERATION = "urn:urn-forge:core:operation:";

const fail = (name: string, reason: string): never => {
  throw new Failure(`${OPERATION}${name}`, reason);
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Decimal);

const same = (left: unknown, right: unknown): boolean => {
  if (left instanceof Decimal && right instanceof Decimal) return left.equals(right);
  if (Array.isArray(left) && Array.isArray(right)) return left.length === right.length && left.every((item, index) => same(item, right[index]));
  if (isRecord(left) && isRecord(right)) {
    const keys = Object.keys(left).filter((name) => left[name] !== undefined);
    return keys.length === Object.keys(right).filter((name) => right[name] !== undefined).length && keys.every((name) => same(left[name], right[name]));
  }
  return left === right;
};

const codePoints = (text: string): number[] => Array.from(text, (character) => character.codePointAt(0) ?? 0);

const byCodePoint = (left: string, right: string): number => {
  const [a, b] = [codePoints(left), codePoints(right)];
  for (let index = 0; index < Math.min(a.length, b.length); index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return a.length - b.length;
};

const order = (left: Decimal | string, right: Decimal | string): number =>
  left instanceof Decimal && right instanceof Decimal ? left.compare(right) : byCodePoint(String(left), String(right));

const whole = (value: Decimal, name: string): number => {
  if (value.scale !== 0 || value.units > BigInt(Number.MAX_SAFE_INTEGER) || value.units < 0n) return fail(name, `${value.toString()} is not a whole number in range`);
  return Number(value.units);
};

const regexes = new Map<string, RegExp>();

const iRegexp = (source: string): RegExp => {
  const known = regexes.get(source);
  if (known !== undefined) return known;
  let text = "";
  let inClass = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index] ?? "";
    if (character === "\\") {
      text += `${character}${source[index + 1] ?? ""}`;
      index += 1;
    } else if (character === "[") {
      inClass = true;
      text += character;
    } else if (character === "]") {
      inClass = false;
      text += character;
    } else text += character === "." && !inClass ? "[^\\n\\r]" : character;
  }
  let regex: RegExp;
  try {
    regex = new RegExp(`^(?:${text})$`, "u");
  } catch {
    return fail("matches", `${source} is not an I-Regexp`);
  }
  regexes.set(source, regex);
  return regex;
};

const DATE = "(\\d{4})-(\\d{2})-(\\d{2})";
const OFFSET = "([Zz]|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)";
const TIME = `([01]\\d|2[0-3]):([0-5]\\d):([0-5]\\d|60)(\\.\\d+)?${OFFSET}`;
const DATE_TIME = new RegExp(`^${DATE}[Tt]${TIME}$`);

const leap = (year: number): boolean => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const validDate = (year: number, month: number, day: number): boolean => month >= 1 && month <= 12 && day >= 1 && day <= [31, leap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]!;

const datePart = (text: string): boolean => {
  const [, year = "", month = "", day = ""] = new RegExp(`^${DATE}$`).exec(text) ?? [];
  return year !== "" && validDate(Number(year), Number(month), Number(day));
};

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

const daysFromCivil = (year: number, month: number, day: number): number => {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yearOfEra = y - era * 400;
  const dayOfYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  return era * 146097 + yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear - 719468;
};

const UNITS: Record<string, string> = { h: "3600", m: "60", s: "1", ms: "0.001", us: "0.000001", ns: "0.000000001" };

const FOLD = new Map(
  FOLDS.trim()
    .split("\n")
    .map((line) => line.split(" ").map((point) => Number.parseInt(point, 16)))
    .map(([from = 0, to = 0]) => [from, String.fromCodePoint(to)]),
);

const civilFromDays = (days: number): [number, number, number] => {
  const shifted = days + 719468;
  const era = Math.floor(shifted / 146097);
  const dayOfEra = shifted - era * 146097;
  const yearOfEra = Math.floor((dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) / 365);
  const dayOfYear = dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const shiftedMonth = Math.floor((5 * dayOfYear + 2) / 153);
  const month = shiftedMonth < 10 ? shiftedMonth + 3 : shiftedMonth - 9;
  return [yearOfEra + era * 400 + (month <= 2 ? 1 : 0), month, dayOfYear - Math.floor((153 * shiftedMonth + 2) / 5) + 1];
};

const FIXED_ZONE = /^([+-])([01]\d|2[0-3]):([0-5]\d)$/;
const GMT = /^GMT(?:([+-])(\d\d):(\d\d)(?::(\d\d))?)?$/;
const zones = new Map<string, Intl.DateTimeFormat>();

const offsetsOf = (name: string, zone: string): ((seconds: number) => number) => {
  if (process.versions.tz !== TZ) return fail(name, `needs the tz database ${TZ}, and Node has ${process.versions.tz ?? "none"}`);
  const fixed = FIXED_ZONE.exec(zone);
  if (fixed !== null) {
    const offset = (fixed[1] === "-" ? -1 : 1) * (Number(fixed[2]) * 3600 + Number(fixed[3]) * 60);
    return () => offset;
  }
  if (!/^[A-Za-z]/.test(zone)) return fail(name, `${zone} is not a zone`);
  let format = zones.get(zone);
  if (format === undefined) {
    try {
      format = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" });
    } catch {
      return fail(name, `${zone} is not a zone`);
    }
    zones.set(zone, format);
  }
  const known = format;
  return (seconds) => {
    const text = known.formatToParts(new Date(seconds * 1000)).find((part) => part.type === "timeZoneName")?.value ?? "";
    const [, sign = "+", hours = "0", minutes = "0", rest = "0"] = GMT.exec(text) ?? [];
    return (sign === "-" ? -1 : 1) * (Number(hours) * 3600 + Number(minutes) * 60 + Number(rest));
  };
};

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
  const days = Math.floor(local / 86400);
  const clock = local - days * 86400;
  const [year, month, day] = civilFromDays(days);
  return { year, month, day, hour: Math.floor(clock / 3600), minute: Math.floor((clock % 3600) / 60), second: clock % 60, fraction, days, offset };
};

const instantsAt = (offsetAt: (seconds: number) => number, local: number): number[] => {
  const offsets = [...new Set([offsetAt(local - 86400), offsetAt(local), offsetAt(local + 86400)])];
  return [...new Set(offsets.map((offset) => local - offset).filter((instant) => instant + offsetAt(instant) === local))].sort((a, b) => a - b);
};

const firstAtOrAfter = (offsetAt: (seconds: number) => number, local: number): number => {
  const offsets = [offsetAt(local - 86400), offsetAt(local), offsetAt(local + 86400)];
  let [low, high] = [local - Math.max(...offsets), local - Math.min(...offsets)];
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (middle + offsetAt(middle) >= local) high = middle;
    else low = middle + 1;
  }
  return low;
};

const two = (value: number): string => String(value).padStart(2, "0");

export const core: CoreCore = {
  equals: (input) => same(input.left, input.right),
  lessThan: (input) => order(input.left, input.right) < 0,
  add: (input) => input.left.add(input.right),
  negate: (input) => input.value.negate(),
  multiply: (input) => input.left.multiply(input.right),
  div: (input) => input.dividend.divide(input.divisor, whole(input.scale, "div"), input.mode as Mode),
  pow: (input) => input.base.pow(whole(input.exponent, "pow")),
  sqrt: (input) => input.value.sqrt(whole(input.scale, "sqrt"), input.mode as Mode),
  scaleOf: (input) => Decimal.of(String(input.value.scaleOf())),
  concat: (input) => `${input.left}${input.right}`,
  characters: (input) => Array.from(input.text) as ListOf<string>,
  codePoint: (input) => {
    const points = codePoints(input.text);
    return points.length === 1 ? Decimal.of(String(points[0])) : fail("code-point", "the text is not one code point");
  },
  matches: (input) => iRegexp(input.regex).test(input.text),
  hasFormat: (input) => FORMATS[input.format]?.(input.text) ?? false,
  fold: (input) => Array.from(input.text, (character) => FOLD.get(character.codePointAt(0) ?? 0) ?? character).join(""),
  toDecimal: (input) => Decimal.of(input.text),
  toString: (input) => input.value.toString(),
  sha256: (input) => createHash("sha256").update(input.text, "utf8").digest("hex"),
  at: (input) => {
    const index = input.index.scale === 0 && input.index.units >= 0n && input.index.units < BigInt(input.list.length) ? Number(input.index.units) : -1;
    return index < 0 ? fail("at", `${input.index.toString()} is not an index of the list`) : (input.list[index] as (typeof input.list)[number]);
  },
  append: (input) => [...input.list, input.item] as unknown as typeof input.list,
  reduce: (input) => input.list.reduce((total, item) => input.step({ item, total }), input.start),
  descendants: (input, maps) => {
    const found: (typeof input.root)[] = [];
    const visit = (node: typeof input.root): void => {
      found.push(node);
      for (const name of input.children) {
        const child = isRecord(node) ? node[name] : undefined;
        if (child === undefined) continue;
        if (Array.isArray(child)) child.forEach(visit);
        else if (maps.includes(name) && isRecord(child)) for (const key of Object.keys(child).sort(byCodePoint)) visit(child[key] as typeof input.root);
        else visit(child as typeof input.root);
      }
    };
    visit(input.root);
    return found as ListOf<typeof input.root>;
  },
  reaches: (input) => {
    type Key = ReturnType<typeof input.from>;
    const next = new Map<string, Key[]>();
    const keys = new Map<string, Key>();
    const id = (value: Key): string => (value instanceof Decimal ? `d${value.toString()}` : `s${value}`);
    for (const item of input.links) {
      const [from, to] = [input.from({ item }), input.to({ item })];
      keys.set(id(from), from);
      next.set(id(from), [...(next.get(id(from)) ?? []), to]);
    }
    const pairs: Link<Key>[] = [];
    for (const start of keys.values()) {
      const seen = new Map<string, Key>();
      const queue = [...(next.get(id(start)) ?? [])];
      while (queue.length > 0) {
        const key = queue.shift() as Key;
        if (seen.has(id(key))) continue;
        seen.set(id(key), key);
        queue.push(...(next.get(id(key)) ?? []));
      }
      for (const to of seen.values()) pairs.push({ from: start, to } as Link<Key>);
    }
    pairs.sort((left, right) => order(left.from, right.from) || order(left.to, right.to));
    return pairs as ListOf<Link<Key>>;
  },
  entries: (input) =>
    Object.keys(input.map)
      .filter((key) => input.map[key] !== undefined)
      .sort(byCodePoint)
      .map((key) => ({ key, value: input.map[key] })) as unknown as ListOf<Entry<(typeof input.map)[string]>>,
  fail: (input) => fail("fail", input.because),
  timestampOf: (input) => {
    const parts = DATE_TIME.exec(input.text);
    const [, year = "", month = "", day = "", hour = "", minute = "", second = "", fraction = "", offset = ""] = parts ?? [];
    if (parts === null || !validDate(Number(year), Number(month), Number(day))) return fail("timestamp-of", `${input.text} is not an RFC 3339 date-time`);
    if (second === "60") return fail("timestamp-of", "a leap second has no timestamp");
    const shift = /^[Zz]$/.test(offset) ? 0 : (offset.startsWith("-") ? -1 : 1) * (Number(offset.slice(1, 3)) * 3600 + Number(offset.slice(4, 6)) * 60);
    const seconds = daysFromCivil(Number(year), Number(month), Number(day)) * 86400 + Number(hour) * 3600 + Number(minute) * 60 + Number(second) - shift;
    return cast(TimestampSchema, { seconds: Decimal.of(String(seconds)).add(Decimal.of(`0${fraction}`)) }, `${OPERATION}timestamp-of`);
  },
  durationOf: (input) => {
    const [, sign = "", rest = ""] = /^([+-]?)(.*)$/s.exec(input.text) ?? [];
    const step = /(\d+(?:\.\d+)?)(h|ms|us|ns|m|s)/y;
    let [total, at] = [Decimal.of("0"), 0];
    while (at < rest.length) {
      step.lastIndex = at;
      const [whole = "", amount = "", unit = ""] = step.exec(rest) ?? [];
      if (whole === "") return fail("duration-of", `${input.text} is not a duration`);
      total = total.add(Decimal.of(amount).multiply(Decimal.of(UNITS[unit] ?? "0")));
      at += whole.length;
    }
    if (rest === "") return fail("duration-of", "the text is empty");
    return cast(DurationSchema, { seconds: sign === "-" ? total.negate() : total }, `${OPERATION}duration-of`);
  },
  date: (input) => {
    const offsetAt = offsetsOf("date", input.zone);
    const [, year = "", month = "", day = ""] = new RegExp(`^${DATE}$`).exec(input.text) ?? [];
    if (!datePart(input.text)) return fail("date", `${input.text} is not an RFC 3339 full-date`);
    const local = daysFromCivil(Number(year), Number(month), Number(day)) * 86400;
    const start = instantsAt(offsetAt, local)[0] ?? firstAtOrAfter(offsetAt, local);
    return cast(TimestampSchema, { seconds: Decimal.of(String(start)) }, `${OPERATION}date`);
  },
  parts: (input) => {
    const time = localOf("parts", input.at, input.zone);
    const weekday = (((time.days % 7) + 7 + 3) % 7) + 1;
    const dayOfYear = time.days - daysFromCivil(time.year, 1, 1) + 1;
    const numbers = { year: time.year, month: time.month, day: time.day, hour: time.hour, minute: time.minute, weekday, "day-of-year": dayOfYear };
    const parts = Object.fromEntries(Object.entries(numbers).map(([key, value]) => [key, Decimal.of(String(value))]));
    return cast(TimePartsSchema, { ...parts, second: Decimal.of(String(time.second)).add(time.fraction) }, `${OPERATION}parts`);
  },
  fromParts: (input) => {
    const offsetAt = offsetsOf("from-parts", input.zone);
    const { parts } = input;
    const [year, month, day, hour, minute] = [parts.year, parts.month, parts.day, parts.hour, parts.minute].map((part) => whole(part, "from-parts")) as [number, number, number, number, number];
    if (!validDate(year, month, day)) return fail("from-parts", `${String(year)}-${two(month)}-${two(day)} is not a date`);
    const [second, fraction] = split(parts.second);
    const instants = instantsAt(offsetAt, daysFromCivil(year, month, day) * 86400 + hour * 3600 + minute * 60 + second);
    if (instants.length !== 1) return fail("from-parts", `the time ${instants.length === 0 ? "does not exist" : "happens twice"} in ${input.zone}`);
    return cast(TimestampSchema, { seconds: Decimal.of(String(instants[0])).add(fraction) }, `${OPERATION}from-parts`);
  },
  formatTime: (input) => {
    const time = localOf("format-time", input.at, input.zone);
    if (time.offset % 60 !== 0) return fail("format-time", `the offset of ${input.zone} has seconds then, which RFC 3339 cannot write`);
    const size = Math.abs(time.offset) / 60;
    const offset = time.offset === 0 ? "Z" : `${time.offset < 0 ? "-" : "+"}${two(Math.floor(size / 60))}:${two(size % 60)}`;
    const fraction = time.fraction.toString().replace(/^0/, "");
    return `${String(time.year).padStart(4, "0")}-${two(time.month)}-${two(time.day)}T${two(time.hour)}:${two(time.minute)}:${two(time.second)}${fraction}${offset}`;
  },
  requiredCheck: (input) => input.properties.every((name) => isRecord(input.value) && (input.value as Record<string, unknown>)[name] !== undefined),
};
