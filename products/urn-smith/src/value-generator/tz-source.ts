import { readFileSync } from "node:fs";

interface Rule {
  from: number;
  to: number;
  month: number;
  day: string;
  at: Clock;
  save: number;
}

interface Clock {
  seconds: number;
  base: "wall" | "standard" | "universal";
}

interface Era {
  standard: number;
  rule: string;
  until: (Clock & { days: number }) | undefined;
}

interface Span {
  era: Era;
  start: number;
  before: Record<Clock["base"], number>;
}

const HOUR = 3600;
const DAY = 24 * HOUR;
const MONTHS = ["ja", "f", "mar", "ap", "may", "jun", "jul", "au", "s", "o", "n", "d"];
const WEEKDAYS = ["su", "m", "tu", "w", "th", "f", "sa"];

const indexIn = (names: string[], text: string): number => names.findIndex((name) => name.startsWith(text.toLowerCase()) || text.toLowerCase().startsWith(name));

export const daysOf = (year: number, month: number, day: number): number => {
  const shifted = month > 2 ? year : year - 1;
  const era = Math.floor(shifted / 400);
  const yearOfEra = shifted - era * 400;
  const dayOfYear = Math.floor((153 * ((month + 9) % 12) + 2) / 5) + day - 1;
  return era * 146097 + yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear - 719468;
};

export const civilOf = (days: number): { year: number; month: number; day: number } => {
  let year = 1970 + Math.floor(days / 365.2425);
  while (daysOf(year, 1, 1) > days) year -= 1;
  while (daysOf(year + 1, 1, 1) <= days) year += 1;
  let month = 12;
  while (daysOf(year, month, 1) > days) month -= 1;
  return { year, month, day: days - daysOf(year, month, 1) + 1 };
};

export const weekdayOf = (days: number): number => (((days + 4) % 7) + 7) % 7;

const secondsOf = (text: string): number => {
  if (text === "-") return 0;
  const [hours = 0, minutes = 0, seconds = 0] = text.replace("-", "").split(":").map(Number);
  return (text.startsWith("-") ? -1 : 1) * (hours * HOUR + minutes * 60 + seconds);
};

const clockOf = (text: string): Clock => {
  const base = /[ugz]$/.test(text) ? "universal" : text.endsWith("s") ? "standard" : "wall";
  return { seconds: secondsOf(text.replace(/[a-z]$/, "")), base };
};

const dayIn = (year: number, month: number, text: string): number => {
  const [, name = "", order = "", number = ""] = /^([A-Za-z]*)(>=|<=)?(\d*)$/.exec(text) ?? [];
  if (name === "") return daysOf(year, month, Number(number));
  const last = order === "";
  const weekday = indexIn(WEEKDAYS, last ? name.slice(4) || name.slice(1) : name);
  const near = last ? daysOf(month === 12 ? year + 1 : year, (month % 12) + 1, 1) - 1 : daysOf(year, month, Number(number));
  const away = weekday - weekdayOf(near);
  return order === ">=" ? near + ((away + 7) % 7) : near - ((7 - away) % 7);
};

export class TzSource {
  readonly version: string;
  private readonly rules = new Map<string, Rule[]>();
  private readonly zones = new Map<string, Era[]>();
  private readonly links = new Map<string, string>();
  private readonly spans = new Map<string, (Span & { end: number })[]>();

  constructor(text: string) {
    this.version = /^# version (\S+)/.exec(text)?.[1] ?? "";
    let eras: Era[] = [];
    for (const line of text.split("\n")) {
      const fields = line.split(/\s+/);
      if (line === "" || line.startsWith("#")) continue;
      if (fields[0] === "R") this.addRule(fields.slice(1));
      else if (fields[0] === "L") this.links.set(fields[2] ?? "", fields[1] ?? "");
      else if (fields[0] === "Z") {
        eras = [];
        this.zones.set(fields[1] ?? "", eras);
        eras.push(this.era(fields.slice(2)));
      } else eras.push(this.era(fields));
    }
  }

  private addRule([name = "", from = "", to = "", , month = "", day = "", at = "", save = ""]: string[]): void {
    const last = to.startsWith("o") ? Number(from) : to.startsWith("ma") ? Number.POSITIVE_INFINITY : Number(to);
    const rule = { from: Number(from), to: last, month: indexIn(MONTHS, month) + 1, day, at: clockOf(at), save: secondsOf(save.replace(/[sd]$/, "")) };
    this.rules.set(name, [...(this.rules.get(name) ?? []), rule]);
  }

  private era([standard = "", rule = "", , year, month = "Ja", day = "1", at = "0"]: string[]): Era {
    if (year === undefined || year === "") return { standard: secondsOf(standard), rule, until: undefined };
    const monthNumber = indexIn(MONTHS, month) + 1;
    return { standard: secondsOf(standard), rule, until: { ...clockOf(at), days: dayIn(Number(year), monthNumber, day) } };
  }

  names(): string[] {
    return [...this.zones.keys(), ...this.links.keys()].sort();
  }

  private changes(name: string, span: Span, year: number): { at: number; save: number }[] {
    const nominal = (this.rules.get(name) ?? [])
      .flatMap((rule) => {
        const newest = Math.min(rule.to, year + 1);
        return [newest, newest - 1, newest - 2].filter((candidate) => candidate >= rule.from).map((candidate) => ({ rule, local: dayIn(candidate, rule.month, rule.day) * DAY + rule.at.seconds }));
      })
      .sort((left, right) => left.local - right.local);
    let save = 0;
    return nominal.map(({ rule, local }) => {
      const at = local - (rule.at.base === "universal" ? 0 : span.era.standard) - (rule.at.base === "wall" ? save : 0);
      const atStart = local - span.before[rule.at.base] === span.start;
      save = rule.save;
      return { at: atStart ? span.start : at, save };
    });
  }

  private saveAt(span: Span, seconds: number): number {
    const { rule, standard } = span.era;
    if (rule === "-") return 0;
    if (/^-?\d/.test(rule)) return secondsOf(rule.replace(/[sd]$/, ""));
    const { year } = civilOf(Math.floor((seconds + standard) / DAY));
    return this.changes(rule, span, year).findLast(({ at }) => at <= seconds)?.save ?? 0;
  }

  private endOf(span: Span): number {
    const { standard, until } = span.era;
    if (until === undefined) return Number.POSITIVE_INFINITY;
    const local = until.days * DAY + until.seconds;
    if (until.base === "universal") return local;
    const end = local - standard;
    if (until.base === "standard") return end;
    const near = [-3 * HOUR, -2 * HOUR, -HOUR, 0, HOUR].map((shift) => this.saveAt(span, end + shift - 1));
    return Math.min(...near.filter((save) => this.saveAt(span, end - save - 1) === save).map((save) => end - save));
  }

  private spansOf(zone: string): (Span & { end: number })[] {
    const known = this.spans.get(zone);
    if (known !== undefined) return known;
    const eras = this.zones.get(this.links.get(zone) ?? zone);
    if (eras === undefined) throw new Error(`${zone} is not in the tz database`);
    const spans: (Span & { end: number })[] = [];
    let [start, before] = [Number.NEGATIVE_INFINITY, { wall: 0, standard: 0, universal: 0 }];
    for (const era of eras) {
      const span = { era, start, before };
      const end = this.endOf(span);
      spans.push({ ...span, end });
      [start, before] = [end, { wall: era.standard + this.saveAt(span, end - 1), standard: era.standard, universal: 0 }];
    }
    this.spans.set(zone, spans);
    return spans;
  }

  offsetAt(zone: string, seconds: number): number {
    const span = this.spansOf(zone).find(({ end }) => seconds < end);
    if (span === undefined) throw new Error(`${zone} has no last line`);
    return span.era.standard + this.saveAt(span, seconds);
  }
}

export const tzSource = (path: string): TzSource => new TzSource(readFileSync(path, "utf8"));
