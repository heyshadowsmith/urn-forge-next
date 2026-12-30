import type { Told } from "./told.ts";

const IMPURE: [RegExp, Told][] = [
  [/^(?:import|export)\b/u, { message: "Must import only the generated files, the runtime and files beside the implementation", fix: "Remove the import, and write the code that it gives in the implementation" }],
  [/^(?:Date\.(?:UTC|parse)\b|new Date\([^)])/u, { message: "Must not use Date, which is not in the pure subset", fix: "Count days with daysBetween, add days with addDays and read a time with timestampOf, all from core.generated.ts" }],
  [/^(?:Date|performance|new Date)\b/u, { message: "Must not read the clock, because the same input must always give the same output", fix: "Add the time to the input of the operation in the contract, and read it from the input" }],
  [/^(?:Math\.random|crypto)\b/u, { message: "Must not make a random value, because the same input must always give the same output", fix: "Add the random value to the input of the operation in the contract, and read it from the input" }],
  [/^Math\./u, { message: "Must not use a member of Math that is not exact", fix: "Use the methods of Decimal, such as add, multiply and divide" }],
  [/\b(?:localeCompare|toLocale\w*)\b/u, { message: "Must not order or write a value by the language of the computer, because the same input must always give the same output", fix: "Compare two texts with < and >, and write a date or an amount in one fixed form" }],
  [/\.at\(/u, { message: "Must not read an item with at and an index that is not a number", fix: "Read the item with list[index]" }],
  [/^(?:let|var)\b/u, { message: "Must keep no value between calls", fix: "Move the declaration into the function, or declare it with const" }],
  [/\[[^\]]+\]$/u, { message: "Must not read a computed text key", fix: "Read a key with valueOf(record, key) from the runtime, and an item with list[index]" }],
];

const CALLED = new Set(["Number", "String", "BigInt", "Boolean", "parseInt", "parseFloat", "isNaN", "isFinite"]);

const namedTold = (found: string): Told => {
  if (CALLED.has(found)) return { message: `Must call ${found}, not pass it on as a value`, fix: `Write (value) => ${found}(value)` };
  return /^[\w$.]+$/u.test(found) ? { message: `Must not use ${found}, which is not in the pure subset` } : {};
};

const FOREIGN = /^["'].*?([^/]+)\.implementation\.ts["']$/u;

const foreignTold = (found: string): Told | undefined => {
  const domain = FOREIGN.exec(found)?.[1];
  if (domain === undefined) return undefined;
  return { message: "Must not import the implementation of another contract, because the scenarios of this contract would then judge its code", fix: `Make the function an operation of that contract, and import it from ${domain}.generated.ts` };
};

export const impureTold = (found: string): Told => foreignTold(found) ?? IMPURE.find(([form]) => form.test(found))?.[1] ?? namedTold(found);
