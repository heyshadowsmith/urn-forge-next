import { between, pick, type Random } from "./random.ts";
import { lastDay } from "./second-formats.ts";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const HEX = "0123456789abcdef";
const FEW = LETTERS.length;

const pad = (value: number, size = 2): string => String(value).padStart(size, "0");
const range = (low: number, high: number): number[] => Array.from({ length: high - low + 1 }, (_, index) => low + index);

const YEARS = [...range(2000, 2100), ...range(1900, 1999)];
const LEAP_YEARS = [1996, 2000, 2024, 2028];
const OFFSETS = ["Z", "+00:00", "+05:30", "-08:00", "+14:00"];
const NAMES = ["a", "bo", "first.last", "a+b", "x_y", "A"];
const HOSTS = ["example.com", "b.co", "example.org", "mail.example.co.uk", "a.io"];
const PLACES = ["", "/", "/a", "/a/b", "/a?b=c", "/a#b", "/a%20b?b=c&d=e#f"];
const NAMED_URIS = ["mailto:a@example.com", "urn:isbn:0451450523", "ftp://example.com/a", "file:///a/b", "http://127.0.0.1:8080/", "http://[::1]/"];

const datesOf = (days: (year: number, month: number) => number[]): string[] => YEARS.flatMap((year) => range(1, 12).flatMap((month) => days(year, month).map((day) => `${String(year)}-${pad(month)}-${pad(day)}`)));

const digits = (random: Random, characters: string, count: number): string => Array.from({ length: count }, () => pick(random, [...characters])).join("");

const randomDate = (random: Random): string => {
  if (random() < 0.1) return `${String(pick(random, LEAP_YEARS))}-02-29`;
  const year = random() < 0.1 ? between(random, 1, 9999) : between(random, 1900, 2100);
  const month = between(random, 1, 12);
  const last = lastDay(year, month);
  return `${pad(year, 4)}-${pad(month)}-${pad(random() < 0.3 ? last : between(random, 1, last))}`;
};

const randomTime = (random: Random): string => {
  const [hour, minute, second] = random() < 0.2 ? [23, 59, 59] : [between(random, 0, 23), between(random, 0, 59), between(random, 0, 59)];
  const fraction = random() < 0.2 ? `.${digits(random, "0123456789", between(random, 1, 6))}` : "";
  return `${pad(hour)}:${pad(minute)}:${pad(second)}${fraction}${random() < 0.5 ? "Z" : (pick(random, OFFSETS) ?? "Z")}`;
};

interface Format {
  few: (index: number) => string;
  many: () => string[];
  random: (random: Random) => string;
  miss: string;
}

const FORMATS: Record<string, Format> = {
  date: { few: (index) => `2000-01-${pad(index + 1)}`, many: () => datesOf((year, month) => range(1, lastDay(year, month))), random: randomDate, miss: "2000-02-30" },
  "date-time": {
    few: (index) => `2000-01-${pad(index + 1)}T00:00:00Z`,
    many: () => datesOf((year, month) => [1, 15, lastDay(year, month)]).flatMap((date) => ["00:00:00", "12:30:00", "23:59:59"].flatMap((time) => ["Z", "+05:30", "-08:00"].map((offset) => `${date}T${time}${offset}`))),
    random: (random) => `${randomDate(random)}T${randomTime(random)}`,
    miss: "2000-02-30T00:00:00Z",
  },
  time: {
    few: (index) => `00:00:${pad(index)}Z`,
    many: () => range(0, 23).flatMap((hour) => range(0, 59).flatMap((minute) => [0, 30, 59].flatMap((second) => OFFSETS.map((offset) => `${pad(hour)}:${pad(minute)}:${pad(second)}${offset}`)))),
    random: randomTime,
    miss: "24:00:00Z",
  },
  uuid: {
    few: (index) => `00000000-0000-0000-0000-${pad(0, 12 - index.toString(16).length)}${index.toString(16)}`,
    many: () => range(1, 8).flatMap((version) => [..."89abAB"].flatMap((variant) => ["0", "a", "F"].map((digit) => `${digit.repeat(8)}-${digit.repeat(4)}-${String(version)}${digit.repeat(3)}-${variant}${digit.repeat(3)}-${digit.repeat(12)}`))),
    random: (random) => {
      const made = `${digits(random, HEX, 8)}-${digits(random, HEX, 4)}-4${digits(random, HEX, 3)}-${digits(random, "89ab", 1)}${digits(random, HEX, 3)}-${digits(random, HEX, 12)}`;
      return random() < 0.2 ? made.toUpperCase() : made;
    },
    miss: "00000000-0000-0000-0000-00000000000g",
  },
  email: {
    few: (index) => `${LETTERS[index] ?? "a"}@example.com`,
    many: () => NAMES.flatMap((name) => HOSTS.map((host) => `${name}@${host}`)),
    random: (random) => `${pick(random, NAMES) ?? "a"}${random() < 0.5 ? digits(random, LETTERS, between(random, 1, 8)) : ""}@${pick(random, HOSTS) ?? "b.co"}`,
    miss: "a.example.com",
  },
  uri: {
    few: (index) => (index === 0 ? "https://example.com" : `https://example.com/${LETTERS[index] ?? "a"}`),
    many: () => [...["https", "http"].flatMap((scheme) => HOSTS.flatMap((host) => PLACES.map((place) => `${scheme}://${host}${place}`))), ...NAMED_URIS],
    random: (random) => (random() < 0.3 ? (pick(random, NAMED_URIS) ?? "urn:a:b") : `https://${pick(random, HOSTS) ?? "b.co"}/${digits(random, LETTERS, between(random, 1, 8))}${pick(random, PLACES.slice(3)) ?? ""}`),
    miss: "https//example.com",
  },
};

export const fewOfFormat = (format: string): string[] => {
  const found = FORMATS[format];
  return found === undefined ? [] : Array.from({ length: FEW }, (_, index) => found.few(index));
};

const many = new Map<string, string[]>();

export const manyOfFormat = (format: string): string[] => {
  const known = many.get(format);
  if (known !== undefined) return known;
  const made = [...fewOfFormat(format), ...(FORMATS[format]?.many() ?? [])];
  many.set(format, made);
  return made;
};

export const randomOfFormat = (format: string, random: Random): string | undefined => FORMATS[format]?.random(random);

export const missOfFormat = (format: string): string | undefined => FORMATS[format]?.miss;
