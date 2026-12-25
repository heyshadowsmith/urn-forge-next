type Key = string | number;

const LONGEST = 500;

const isDecimal = (value: unknown): value is { equals: (other: unknown) => boolean } => typeof (value as { equals?: unknown } | null | undefined)?.equals === "function";
const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

export const differenceAt = (left: unknown, right: unknown): Key[] | undefined => {
  if (isDecimal(left)) return isDecimal(right) && left.equals(right) ? undefined : [];
  if (!isObject(left)) return Object.is(left, right) ? undefined : [];
  if (!isObject(right) || isDecimal(right) || Array.isArray(left) !== Array.isArray(right)) return [];
  const items = Object.entries(left);
  const others = new Map(Object.entries(right).map((entry): [string, [string, unknown]] => [entry[0], entry]));
  for (const [key, item] of items) {
    const other = others.get(key);
    if (other === undefined) return [key];
    const inside = differenceAt(item, other[1]);
    if (inside !== undefined) return [key, ...inside];
  }
  const known = new Set(items.map(([key]) => key));
  const extra = [...others.keys()].find((key) => !known.has(key));
  return extra === undefined ? undefined : [extra];
};

export const pathText = (path: readonly Key[]): string => path.map((key) => `/${String(key)}`).join("");

export const written = (value: unknown): string => {
  if (typeof value === "string") return JSON.stringify(value);
  if (!isObject(value) || isDecimal(value)) return String(value);
  if (Array.isArray(value)) return `[${value.map(written).join(", ")}]`;
  const entries = Object.entries(value).map(([key, item]) => `${/^[A-Za-z][\w-]*$/u.test(key) ? key : JSON.stringify(key)}: ${written(item)}`);
  return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
};

export const shown = (value: unknown): string => {
  const text = written(value);
  return text.length > LONGEST ? `${text.slice(0, LONGEST).toWellFormed()}…` : text;
};

const partOf = (value: unknown, [key, ...rest]: readonly Key[]): string => {
  if (key === undefined) return shown(value);
  const entry = Object.entries(value as object).find(([name]) => name === String(key));
  return entry === undefined ? "nothing" : partOf(entry[1], rest);
};

export const gaveLines = (gave: unknown, expected: unknown, path: readonly Key[]): string[] => [
  `  gave: ${shown(gave)}`,
  ...(path.length === 0 ? [] : [`  at ${pathText(path)}: gave ${partOf(gave, path)}, expected ${partOf(expected, path)}`]),
];
