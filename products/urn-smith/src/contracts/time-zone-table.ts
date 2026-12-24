import { writeFileSync } from "node:fs";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { TZ } from "../value-generator/second-time.ts";
import { TZ_VERSION } from "./tz-version.ts";

export type OffsetAt = (seconds: number) => number;

interface Change {
  at: number;
  offset: number;
}

interface YearlyRule {
  month: number;
  week: number;
  weekday: number;
  time: number;
  before: number;
  offset: number;
}

const DAY = 86400;
const STEP = 2 * DAY;
const QUARTER = 900;
const START = Date.UTC(1800, 0, 1) / 1000;
const RULED = Date.UTC(2088, 0, 1) / 1000;
const END = Date.UTC(2121, 0, 1) / 1000;
const WORKERS = 4;
const GMT = /^GMT(?:([+-])(\d\d):(\d\d)(?::(\d\d))?)?$/;

export const intlOffsets = (zone: string): OffsetAt => {
  const format = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" });
  return (seconds) => {
    const text = format.formatToParts(new Date(seconds * 1000)).find((part) => part.type === "timeZoneName")?.value ?? "";
    const [, sign, hours = "0", minutes = "0", rest = "0"] = GMT.exec(text) ?? [];
    return (sign === "-" ? -1 : 1) * (Number(hours) * 3600 + Number(minutes) * 60 + Number(rest));
  };
};

const changesOf = (offsetAt: OffsetAt): Change[] => {
  const changes: Change[] = [];
  let before = offsetAt(START);
  let start = START;
  while (start < END) {
    let [low, high] = [start, start + STEP];
    start = high;
    if (offsetAt(high) === before) continue;
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2);
      if (offsetAt(middle) === before) low = middle;
      else high = middle;
    }
    before = offsetAt(high);
    changes.push({ at: high, offset: before });
    start = high;
  }
  return changes;
};

const dayOf = (year: number, { month, week, weekday }: Pick<YearlyRule, "month" | "week" | "weekday">): number => {
  const first = Date.UTC(year, month, 1) / 1000 / DAY;
  const next = Date.UTC(year, month + 1, 1) / 1000 / DAY;
  const day = first + ((weekday - new Date(first * DAY * 1000).getUTCDay() + 7) % 7) + 7 * (week - 1);
  return day < next ? day : day - 7;
};

const yearOf = (seconds: number): number => new Date(seconds * 1000).getUTCFullYear();

const instantOf = (rule: YearlyRule, year: number): number => dayOf(year, rule) * DAY + rule.time - rule.before;

const ruleOf = (changes: Change[], before: number, zone: string): YearlyRule => {
  const locals = changes.map(({ at }) => at + before);
  const month = new Date((locals[0] ?? 0) * 1000).getUTCMonth();
  const days = [1, 2, 3, 4, 5].flatMap((week) => [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ month, week, weekday })));
  const fits = days.flatMap((day) => {
    const times = new Set(locals.map((local) => local - dayOf(yearOf(local), day) * DAY));
    const [time = 0] = times;
    return times.size === 1 ? [{ ...day, time, before, offset: changes[0]?.offset ?? 0 }] : [];
  });
  const [rule] = fits.sort((left, right) => Math.abs(left.time) - Math.abs(right.time));
  if (rule === undefined) throw new Error(`no yearly rule gives the changes of ${zone}`);
  return rule;
};

const rulesOf = (changes: Change[], zone: string): YearlyRule[] => {
  const late = changes.filter(({ at }) => at >= RULED);
  const [first, second] = late;
  if (first === undefined || second === undefined || yearOf(late.at(-1)?.at ?? 0) < 2120) return [];
  return [ruleOf(late.filter((_, index) => index % 2 === 0), second.offset, zone), ruleOf(late.filter((_, index) => index % 2 === 1), first.offset, zone)];
};

const withoutRuled = (changes: Change[], rules: YearlyRule[]): Change[] => {
  if (rules.length === 0) return changes;
  const ruled = changes.map(({ at, offset }) => rules.some((rule) => rule.offset === offset && instantOf(rule, yearOf(at + rule.before)) === at));
  return changes.slice(0, ruled.lastIndexOf(false) + 2);
};

const written = (seconds: number): string => (seconds % QUARTER === 0 ? (seconds / QUARTER).toString(36) : `.${seconds.toString(36)}`);

export const zoneText = (offsetAt: OffsetAt, zone: string): string => {
  const all = changesOf(offsetAt);
  const rules = rulesOf(all, zone);
  const changes = withoutRuled(all, rules);
  const offsets = [...new Set([offsetAt(START), ...changes.map(({ offset }) => offset)])];
  if (offsets.length > 36) throw new Error(`${zone} has more offsets than one character can name`);
  const steps = changes.map(({ at, offset }, index) => `${written(at - (changes[index - 1]?.at ?? 0))}${offsets.indexOf(offset).toString(36)}`);
  return [offsets.join(" "), steps.join(" "), rules.map(({ month, week, weekday, time, before, offset }) => [month, week, weekday, time, before, offset].join(" ")).join(",")].join("|");
};

export const timeZoneTable = (texts: Map<string, string>): string => {
  const names = new Map<string, string[]>();
  for (const [name, text] of [...texts].sort(([left], [right]) => (left < right ? -1 : 1))) names.set(text, [...(names.get(text) ?? []), name]);
  return [
    `// Generated by time-zone-table.ts from the tz database ${TZ_VERSION} of Node.js. Do not edit.`,
    "// Each line holds the names of a zone, its offsets, its changes and its yearly rules.",
    "export const TIME_ZONES: string = `",
    ...[...names].map(([text, same]) => `${same.join(" ")}|${text}`),
    "`;",
    "",
    'export const UNKNOWN_ZONE = "is not a zone";',
    "",
  ].join("\n");
};

const textsOf = async (names: string[]): Promise<Map<string, string>> => {
  const parts = Array.from({ length: WORKERS }, (_, turn) => names.filter((_name, index) => index % WORKERS === turn));
  const found = await Promise.all(
    parts.map((part) => new Promise<[string, string][]>((resolve, reject) => new Worker(new URL(import.meta.url), { workerData: part }).on("message", resolve).on("error", reject))),
  );
  return new Map(found.flat());
};

if (!isMainThread && import.meta.main) parentPort?.postMessage((workerData as string[]).map((zone) => [zone, zoneText(intlOffsets(zone), zone)]));
else if (import.meta.main) {
  if (process.versions.tz !== TZ_VERSION) throw new Error(`the tz database of Node.js is ${process.versions.tz ?? "missing"}, not ${TZ_VERSION}`);
  writeFileSync(new URL("time-zone-data.generated.ts", import.meta.url), timeZoneTable(await textsOf(TZ.names().filter((name) => name !== "Factory"))));
  process.stdout.write("time-zone-data.generated.ts\n");
}
