import type { ValueModel } from "../model/model.ts";
import { addDays } from "./second-time.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/u;
const WHOLE = /^\d{1,4}$/u;
const LONGEST_LIST = 100;

const partsOf = (value: ValueModel): ValueModel[] => [value, ...("list" in value ? value.list.flatMap(partsOf) : "map" in value ? Object.values(value.map).flatMap(partsOf) : [])];

const sized = (list: ValueModel[], size: number): ValueModel => ({ list: Array.from({ length: size }, (_, index) => list[index % list.length]!) });

const changesOf = (value: ValueModel, number: string, dates: string[]): ValueModel[] => {
  if ("decimal" in value) return [{ decimal: number }];
  if ("string" in value && DATE.test(value.string) && WHOLE.test(number)) {
    return dates.flatMap((date) => [number, `-${number}`].flatMap((days) => addDays(date, days) ?? [])).map((string) => ({ string }));
  }
  if ("list" in value && value.list.length > 0 && WHOLE.test(number) && Number(number) <= LONGEST_LIST) return [sized(value.list, Number(number))];
  return [];
};

const changedAt = (value: ValueModel, number: string, dates: string[]): ValueModel[] => {
  const inside = "list" in value
    ? value.list.flatMap((item, at) => changedAt(item, number, dates).map((next): ValueModel => ({ list: value.list.with(at, next) })))
    : "map" in value
      ? Object.entries(value.map).flatMap(([name, item]) => changedAt(item, number, dates).map((next): ValueModel => ({ map: { ...value.map, [name]: next } })))
      : [];
  return [...changesOf(value, number, dates), ...inside];
};

const plainest = (value: ValueModel, number: string): ValueModel => {
  if ("decimal" in value) return { decimal: number };
  if ("list" in value) return { list: value.list.slice(0, 1).map((item) => plainest(item, number)) };
  if ("map" in value) return { map: Object.fromEntries(Object.entries(value.map).map(([name, item]) => [name, plainest(item, number)])) };
  return value;
};

const basesOf = (inputs: readonly ValueModel[]): ValueModel[] => {
  const bases = [...inputs.flatMap((input) => ["1", "0"].map((number) => plainest(input, number))), ...inputs];
  return [...new Map(bases.map((base) => [JSON.stringify(base), base])).values()];
};

export const inputsWithNumbers = (inputs: readonly ValueModel[], numbers: readonly string[], most: number): ValueModel[] => {
  const found = new Map<string, ValueModel>();
  for (const input of basesOf(inputs)) {
    const dates = [...new Set(partsOf(input).flatMap((part) => ("string" in part && DATE.test(part.string) ? [part.string] : [])))];
    for (const number of numbers) {
      for (const value of changedAt(input, number, dates)) {
        found.set(JSON.stringify(value), value);
        if (found.size >= most) return [...found.values()];
      }
    }
  }
  return [...found.values()];
};
