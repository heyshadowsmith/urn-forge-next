import { pureImplementationRule } from "../contracts/scenario-checking.generated.ts";
import { causeLine } from "./cause.ts";
import { impureTold } from "./impure.ts";
import { type Found, foundAt } from "./verdict.ts";

export type UseSeen =
  | { kind: "module"; target?: string; beside: boolean; follows: boolean; known: boolean }
  | { kind: "own-name" | "member-name" | "called-name" | "made-name" | "value-name"; name: string }
  | { kind: "read-name"; name: string; member: string }
  | { kind: "text"; text: string; key: boolean }
  | { kind: "typed"; fits: boolean }
  | { kind: "construct"; name: string };

export interface RefusedUse {
  path: string;
  line: number;
  text: string;
}

export const SHIPPED = ["runtime.ts", "core.implementation.ts", "i-regexp.ts", "tz-version.ts", "case-folding.generated.ts", "time-zone-data.generated.ts", "yaml.ts"];

const FORBIDDEN = /constructor|prototype|__proto__/u;
const FORBIDDEN_NAME = /^(?:constructor|prototype|__proto__)$/u;
const VALUES = ["undefined", "NaN", "Infinity"];
const FUNCTIONS = ["isNaN", "isFinite", "parseInt", "parseFloat"];
const MATH = ["abs", "ceil", "clz32", "f16round", "floor", "fround", "imul", "max", "min", "round", "sign", "trunc", "E", "LN10", "LN2", "LOG10E", "LOG2E", "PI", "SQRT1_2", "SQRT2"];
const NUMBER = ["isInteger", "isFinite", "isNaN", "isSafeInteger", "parseFloat", "parseInt", "MAX_SAFE_INTEGER", "MIN_SAFE_INTEGER", "EPSILON", "MAX_VALUE", "MIN_VALUE", "POSITIVE_INFINITY", "NEGATIVE_INFINITY", "NaN"];
const MEMBERS = new Map<string, string[]>([
  ["Math", MATH],
  ["JSON", ["parse", "stringify"]],
  ["Number", NUMBER],
  ["String", ["fromCharCode", "fromCodePoint", "raw"]],
  ["Array", ["isArray", "from", "of"]],
  ["Object", ["entries", "keys", "values", "fromEntries", "hasOwn", "freeze", "isFrozen", "is", "assign"]],
  ["BigInt", ["asIntN", "asUintN"]],
  ...["Map", "Set", "RegExp", "Error", "TypeError", "RangeError", "Boolean"].map((name): [string, string[]] => [name, []]),
]);

export const PURE_GLOBALS = [...VALUES, ...FUNCTIONS, ...MEMBERS.keys()];

export const nameOfPath = (path: string): string => path.slice(path.lastIndexOf("/") + 1);

export const isTrusted = (path: string, beside: boolean): boolean => path.endsWith(".generated.ts") || (beside && SHIPPED.includes(nameOfPath(path)));

const fromMachine = (name: string): boolean => name === "stack" || name === "localeCompare" || name.startsWith("toLocale");

const refusedIf = (refused: boolean): "pure" | "refused" => (refused ? "refused" : "pure");

export const verdictOfUse = (use: UseSeen): "pure" | "refused" | "read" => {
  switch (use.kind) {
    case "module":
      if (use.target === undefined) return "refused";
      if (isTrusted(use.target, use.beside)) return "pure";
      return use.follows && use.known && use.target.endsWith(".ts") ? "read" : "refused";
    case "own-name":
      return refusedIf(FORBIDDEN_NAME.test(use.name));
    case "member-name":
      return refusedIf(FORBIDDEN_NAME.test(use.name) || fromMachine(use.name));
    case "called-name":
      return refusedIf(!PURE_GLOBALS.includes(use.name));
    case "made-name":
      return refusedIf(!VALUES.includes(use.name) && !MEMBERS.has(use.name));
    case "read-name":
      return refusedIf(!VALUES.includes(use.name) && MEMBERS.get(use.name)?.includes(use.member) !== true);
    case "value-name":
      return refusedIf(!VALUES.includes(use.name));
    case "text":
      return refusedIf(FORBIDDEN.test(use.text) || (use.key && fromMachine(use.text)));
    case "typed":
      return refusedIf(!use.fits);
    case "construct":
      return "refused";
  }
};

const LONGEST = 60;

const shortened = (text: string): string => {
  const line = text.replace(/\s+/gu, " ");
  return line.length > LONGEST ? `${line.slice(0, LONGEST - 1)}…` : line;
};

export const firstOnEachLine = (refused: readonly RefusedUse[]): RefusedUse[] => {
  const first = new Map<number, RefusedUse>();
  for (const use of refused) if (!first.has(use.line)) first.set(use.line, { ...use, text: shortened(use.text) });
  return [...first.values()].sort((left, right) => left.line - right.line);
};

export const impureProblem = ({ path, line, text }: RefusedUse): Found => foundAt(`${path}:${line}`, pureImplementationRule, [causeLine(text)], impureTold(text));
