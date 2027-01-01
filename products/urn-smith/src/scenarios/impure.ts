import type { Told } from "./told.ts";

const IMPURE: [RegExp, Told][] = [
  [/^(?:import|export)\b/u, { message: "Must import only the generated files, the runtime and files beside the implementation" }],
  [/^(?:Date\.(?:UTC|parse)\b|new Date\([^)])/u, { message: "Must not use Date, which is not in the pure subset" }],
  [/^(?:Date|performance|new Date)\b/u, { message: "Must not read the clock, because the same input must always give the same output" }],
  [/^(?:Math\.random|crypto)\b/u, { message: "Must not make a random value, because the same input must always give the same output" }],
  [/^Math\./u, { message: "Must not use a member of Math that is not exact" }],
  [/\b(?:localeCompare|toLocale\w*)\b/u, { message: "Must not order or write a value by the language of the computer, because the same input must always give the same output" }],
  [/\.at\(/u, { message: "Must not read an item with at and an index that is not a number" }],
  [/setFullChecks/u, { message: "Must not use setFullChecks, because the app and its tests decide which checks run" }],
  [/^(?:let|var)\b/u, { message: "Must keep no value between calls" }],
  [/\[[^\]]+\]$/u, { message: "Must not read a computed text key" }],
];

const CALLED = new Set(["Number", "String", "BigInt", "Boolean", "parseInt", "parseFloat", "isNaN", "isFinite"]);

const namedTold = (found: string): Told => {
  if (CALLED.has(found)) return { message: `Must call ${found}, not pass it on as a value` };
  return /^[\w$.]+$/u.test(found) ? { message: `Must not use ${found}, which is not in the pure subset` } : {};
};

const FOREIGN = /^["'].*?([^/]+)\.implementation\.ts["']$/u;

const foreignTold = (found: string): Told | undefined => {
  const domain = FOREIGN.exec(found)?.[1];
  if (domain === undefined) return undefined;
  return { message: "Must not import the implementation of another contract, because the scenarios of this contract would then judge its code" };
};

export const impureTold = (found: string): Told => foreignTold(found) ?? IMPURE.find(([form]) => form.test(found))?.[1] ?? namedTold(found);
