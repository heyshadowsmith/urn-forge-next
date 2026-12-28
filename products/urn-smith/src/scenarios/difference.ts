type Key = string | number;

const LONGEST = 500;

const isDecimal = (value: unknown): value is { equals: (other: unknown) => boolean } => typeof (value as { equals?: unknown } | null | undefined)?.equals === "function";
const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

export const differenceAt = (left: unknown, right: unknown): Key[] | undefined => {
  if (isDecimal(left)) return isDecimal(right) && left.equals(right) ? undefined : [];
  if (!isObject(left)) return Object.is(left, right) ? undefined : [];
  if (!isObject(right) || isDecimal(right) || Array.isArray(left) !== Array.isArray(right)) return [];
  for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
    if (!Object.hasOwn(left, key) || !Object.hasOwn(right, key)) return [key];
    const inside = differenceAt((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key]);
    if (inside !== undefined) return [key, ...inside];
  }
  return undefined;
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

const partOf = (value: unknown, path: readonly Key[]): string => {
  let part = value;
  for (const key of path) {
    if (!Object.hasOwn(part as object, key)) return "nothing";
    part = (part as Record<Key, unknown>)[key];
  }
  return shown(part);
};

export const gaveLines = (gave: unknown, expected: unknown, path: readonly Key[]): string[] => [
  `  gave: ${shown(gave)}`,
  ...(path.length === 0 ? [`  expected: ${shown(expected)}`] : [`  at ${pathText(path)}: gave ${partOf(gave, path)}, expected ${partOf(expected, path)}`]),
];
