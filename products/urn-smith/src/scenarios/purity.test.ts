import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { impurePlaces, readByGate } from "../shell/implementation-files.ts";
import { impureTold } from "./impure.ts";

const folders: string[] = [];

const folderWith = (files: Record<string, string>): string => {
  const folder = mkdtempSync(join(tmpdir(), "purity-"));
  folders.push(folder);
  for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
  return folder;
};

after(() => {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

const PURE = [
  'import type { Stats } from "node:fs";',
  'import { Decimal } from "./runtime.ts";',
  'import type { TallyImplementation } from "./tally.generated.ts";',
  "const KEYS = new Set([\"a\", \"b\"]);",
  "const TABLE: { a?: number } = {};",
  "TABLE.a = 1;",
  "KEYS.add(\"c\");",
  "export const implementation = {",
  "  total: (input: { items: number[]; note?: string }): number => input.items.reduce((sum, item) => sum + Math.floor(item), 0),",
  "  size: (input: Stats): number => Number.parseInt(String(input.size), 10),",
  "  keys: (input: Record<string, number>): string[] => Object.keys(input).filter((key) => KEYS.has(key)),",
  "  max: (input: { items: number[] }): number => { try { return Math.max(...input.items, NaN, Infinity); } catch (error) { throw new Error(String(error)); } },",
  "  json: (input: string): unknown => JSON.parse(input) ?? undefined,",
  "  local: (process: number): number => { const Date = process; return Date + isNaN(process) ? 1 : 0; },",
  "  decimal: (input: string): Decimal => Decimal.of(input),",
  "  depth: (input: string[]): number => { const stack = [...input]; return stack.length; },",
  "  each: (input: { list: string[] }): string[] => { const out: string[] = []; outer: for (const item of input.list) { if (item === \"\") continue outer; out.push(item); } return [...out, ...Array.from(new Map([[1, 2]]).keys(), (key) => String(key))]; },",
  "  count: (input: { items: number[]; n: number }): number => { let total = 0; for (const item of input.items) total += item; const box = { n: total }; box.n += 1; box.n++; input.n = box.n; return input.n; },",
  "  shadow: (KEYS: number[]): number => KEYS.push(1),",
  "  quoted: (input: { \"women-only\": boolean }): boolean => input[\"women-only\"],",
  "  template: (input: { \"women-only\": boolean }): boolean => input[`women-only`],",
  "  items: (input: { list: number[] }): number[] => { const out: number[] = []; for (let index = 0; index < input.list.length; index += 1) { const item = input.list[index]; if (item !== undefined) out[out.length] = item; } return out; },",
  "  opposite: (input: { heading: number }): string => [\"N\", \"E\", \"S\", \"W\"][(input.heading + 2) % 4] ?? \"\",",
  "  pairs: (input: { left: number[]; right: number[] }): boolean => input.left.every((item, index) => item === input.right?.[index]),",
  "  generic: <Index extends number>(list: string[], index: Index): string | undefined => list[index],",
  "  last: (input: { list: string[] }): string | undefined => input.list.at(-1) ?? input.list.at(0),",
  "  moment: (input: { at: string }): string => input.at,",
  "  exact: (input: { value: number }): number => Math.trunc(input.value) + Math.fround(input.value) + Math.imul(2, 3) + Math.sign(input.value) + Math.clz32(1) + Math.PI,",
  "  whole: (input: { size: number }): bigint => { let all = 10n ** BigInt(input.size); all **= 2n; return all; },",
  "} satisfies Partial<TallyImplementation> & Record<string, unknown>;",
  "",
].join("\n");

test("an implementation that uses only the pure subset has no problem", () => {
  const folder = folderWith({ "tally.implementation.ts": PURE });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), []);
});

const REFUSED: [string, string][] = [
  ["an import of a package", 'import { parse } from "yaml";'],
  ["an import of a node module", 'import { readFileSync } from "node:fs";'],
  ["an import of a relative file that is not there", 'import { gone } from "./gone.ts";'],
  ["a dynamic import", 'export const load = () => import("./runtime.ts");'],
  ["an export from a module that is not trusted", 'export { helper } from "./helper.ts";'],
  ["a require", 'export const load = () => require("node:fs");'],
  ["an impure global", "export const quit = () => process.exit(1);"],
  ["globalThis", "export const all = () => globalThis;"],
  ["Date", "export const now = () => Date.now();"],
  ["eval", 'export const run = () => eval("1");'],
  ["Function", 'export const make = () => new Function("return 1");'],
  ["Reflect", "export const own = (value: object) => Reflect.ownKeys(value);"],
  ["Symbol", 'export const mark = () => Symbol("a");'],
  ["Promise", "export const later = () => Promise.resolve(1);"],
  ["console", "export const say = () => console.log(1);"],
  ["arguments", "export function count() { return arguments.length; }"],
  ["a global that a nested block declares but this place does not", "export const now = () => { { const Date = 1; } return Date; };"],
  ["a global in a shorthand property", "export const box = () => ({ process });"],
  ["an ambient declaration", "declare const clock: () => number;"],
  ["Math.random", "export const roll = () => Math.random();"],
  ["a member of Object that is not in the allowlist", 'export const own = () => Object.getOwnPropertyDescriptor({}, "a");'],
  ["a member of JSON that is not in the allowlist", "export const raw = () => JSON.rawJSON;"],
  ["a static member of Map", "export const group = (items: number[]) => Map.groupBy(items, (item) => item);"],
  ["an allowlisted global as a bare value", "export const object = Object;"],
  ["an allowlisted function as a bare value", "export const parse = parseInt;"],
  ["a Math function whose digits differ between computers", "export const wave = () => Math.sin(2.5);"],
  ["Math.pow", "export const power = () => Math.pow(0.1, 0.06);"],
  ["Math.sqrt", "export const root = () => Math.sqrt(2);"],
  ["Math.sumPrecise, which the pinned Node.js does not have", "export const sum = () => Math.sumPrecise([0.1, 0.2]);"],
  ["a member of Math in brackets", 'export const wave = () => Math["sin"](2.5);'],
  ["the operator **, which counts as Math.pow does", "export const power = (value: number) => value ** 0.06;"],
  ["the operator **=", "export const power = (value: number) => { let all = value; all **= 0.06; return all; };"],
  ["an at with a computed index", "export const item = (value: number[], index: number) => value.at(index);"],
  ["an optional at with a computed index", "export const item = (value: number[] | undefined, index: number) => value?.at?.(index);"],
  ["an at in brackets with a computed index", 'export const item = (value: number[], index: number) => value["at"](index);'],
  ["an at with no index", "export const item = (value: { at: () => number }) => value.at();"],
  ["a __proto__ key in brackets", 'export const parent = (value: { [key: string]: unknown }) => value["__proto__"];'],
  ["a stack key in brackets", 'export const where = (error: Error) => error["stack"];'],
  ["a stack key in a template in brackets", "export const where = (error: Error) => error[`stack`];"],
  ["a localeCompare key in brackets", 'export const order = (left: string, right: string) => left["localeCompare"](right);'],
  ["a stack destructuring key in quotes", 'export const where = ({ "stack": found }: { stack?: string }) => found;'],
  ["a push in brackets to a module-level array", 'const seen: number[] = []; export const add = (item: number) => seen["push"](item);'],
  ["a change to an item of a module-level array", "const seen: number[] = [0]; export const add = (item: number) => { seen[0] = item; };"],
  ["a key of the type any", "export const pick = (value: number[], key: any) => value[key];"],
  ["a key that is a number or a text", "export const pick = (value: Record<string, number>, key: number | string) => value[key];"],
  ["a computed member access", "export const at = (value: Record<string, number>, key: string) => value[key];"],
  ["an optional computed member access", "export const first = (key: string, value?: Record<string, number>) => value?.[key];"],
  ["a computed key in a destructuring", "export const pick = (key: string, { [key]: found }: Record<string, number>) => found;"],
  ["a constructor property access", "export const maker = (value: object) => value.constructor;"],
  ["a prototype key of an object literal", "export const box = { prototype: 1 };"],
  ["a __proto__ destructuring key", "export const parent = ({ __proto__: found }: { __proto__: unknown }) => found;"],
  ["a constructor method", "export const box = { constructor() { return 1; } };"],
  ["a string that holds constructor", 'export const name = "the constructor";'],
  ["a template part that holds prototype", "export const name = (value: number) => `${String(value)}.prototype`;"],
  ["new.target", "export function made() { return new.target; }"],
  ["a stack property access", "export const where = (error: Error) => error.stack;"],
  ["a stack destructuring key", "export const where = ({ stack }: { stack?: string }) => stack;"],
  ["a localeCompare call", "export const order = (left: string, right: string) => left.localeCompare(right);"],
  ["a toLocaleString call", "export const shown = (value: number) => value.toLocaleString();"],
  ["a toLocaleUpperCase call", "export const loud = (value: string) => value.toLocaleUpperCase();"],
  ["import.meta", "export const where = () => import.meta.url;"],
  ["a module-level let", "let calls = 0;"],
  ["a module-level var", "var calls = 0;"],
  ["a module-level using", "using held = null;"],
  ["a module-level await using", "await using held = null;"],
  ["a change to a module-level property in a function", "const box = { n: 0 }; export const bump = () => { box.n = 1; };"],
  ["a compound change to a module-level property", "const box = { n: 0 }; export const bump = () => { box.n += 1; };"],
  ["an increment of a module-level property", "const box = { n: 0 }; export const bump = () => box.n++;"],
  ["a decrement before a module-level property", "const box = { n: 0 }; export const drop = () => --box.n;"],
  ["a delete of a module-level property", "const box: { n?: number } = { n: 0 }; export const drop = () => delete box.n;"],
  ["a push to a module-level array", "const seen: number[] = []; export const add = (item: number) => seen.push(item);"],
  ["a set on a module-level map", "const seen = new Map<string, number>(); export const add = (key: string) => seen.set(key, 1);"],
  ["an add to a module-level set", "const seen = new Set<string>(); export const add = (key: string) => seen.add(key);"],
  ["a sort of a module-level array", "const list = [2, 1]; export const order = () => list.sort();"],
  ["a change to an imported binding", "export const swap = () => { Decimal.of = () => new Decimal(); };"],
  ["a destructuring into a module-level property", "const box = { n: 0 }; export const take = (value: { n: number }) => { ({ n: box.n } = value); };"],
  ["a loop that writes a module-level property", "const box = { n: 0 }; export const last = (list: number[]) => { for (box.n of list); };"],
  ["a change in a method", "const box = { n: 0 }; export const implementation = { bump() { box.n = 1; } };"],
  ["an array destructuring into a module-level property", "const box = { n: 0 }; export const take = (list: number[]) => { [box.n] = list; };"],
  ["a rest element into a module-level property", "const box = { rest: [0] }; export const take = (list: number[]) => { [...box.rest] = list; };"],
  ["a default in a destructuring into a module-level property", "const box = { n: 0 }; export const take = (value: { n?: number }) => { ({ n: box.n = 1 } = value); };"],
  ["a shorthand destructuring into an imported binding", "export const take = (value: { Decimal: never }) => { ({ Decimal } = value); };"],
  ["a spread destructuring into a module-level property", "const box = { rest: {} }; export const take = (value: object) => { ({ ...box.rest } = value); };"],
  ["a change through a cast of a module-level value", "const box = { n: 0 }; export const bump = () => { (box as { n: number }).n = 1; };"],
  ["a change through this", "export const implementation = { n: 0, bump() { this.n = 1; } };"],
];

for (const [kind, line] of REFUSED) {
  test(`an implementation is refused at the line of ${kind}`, () => {
    const folder = folderWith({ "tally.implementation.ts": ['import { Decimal } from "./runtime.ts";', line, "export const one = Decimal.of(\"1\");", ""].join("\n"), "runtime.ts": "export class Decimal {}\n", "helper.ts": "export const helper = 1;\n" });
    assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [`${join(folder, "tally.implementation.ts")}:2`]);
  });
}

const COUNTED = "Must not use Date, which is not in the pure subset";
const CLOCK = "Must not read the clock, because the same input must always give the same output";

for (const [code, message, cause] of [
  ["Date.UTC(2026, 0, 1)", COUNTED, "Date.UTC"],
  ["Date.parse(day)", COUNTED, "Date.parse"],
  ["new Date(day)", COUNTED, "new Date(day)"],
  ["new Date(day).getTime()", COUNTED, "new Date(day)"],
  ["new Date()", CLOCK, "new Date()"],
  ["Date.now()", CLOCK, "Date.now"],
] as const) {
  test(`${code} is refused with a message that is true`, () => {
    const folder = folderWith({ "tally.implementation.ts": `export const found = (day: string): unknown => [day, ${code}];\n` });
    const [place] = readByGate(join(folder, "tally.implementation.ts")).impure;
    assert.equal(place?.found, cause);
    assert.equal(impureTold(cause).message, message);
  });
}

for (const [cause, message, fix] of [
  ["key(a).localeCompare", "Must not order or write a value by the language of the computer, because the same input must always give the same output", "Compare two texts with < and >, and write a date or an amount in one fixed form"],
  ["value.toLocaleString", "Must not order or write a value by the language of the computer, because the same input must always give the same output", "Compare two texts with < and >, and write a date or an amount in one fixed form"],
  ["Number", "Must call Number, not pass it on as a value", "Write (value) => Number(value)"],
  ["globalThis", "Must not use globalThis, which is not in the pure subset", undefined],
  ["key + 1", undefined, undefined],
] as const) {
  test(`${cause} gets one reason, and not the list of the pure subset`, () => assert.deepEqual([impureTold(cause).message, impureTold(cause).fix], [message, fix]));
}

test("the fix for Date names the operations of the core that count days and read a time", () => {
  assert.match(impureTold("Date.UTC").fix ?? "", /daysBetween.*addDays.*timestampOf.*core\.generated\.ts/u);
  assert.match(impureTold("Date.now").fix ?? "", /Add the time to the input/u);
});

test("an implementation is refused once at each line that breaks the subset, in the order of the lines", () => {
  const core = ["export const a = (value: Record<string, number>, key: string) => value[key];", "export const b = 1;", "export const c = () => Date.now() + Math.random();", ""].join("\n");
  const folder = folderWith({ "tally.implementation.ts": core });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [1, 3].map((line) => `${join(folder, "tally.implementation.ts")}:${String(line)}`));
});

test("a relative module that the implementation imports is checked, and its problem is reported in that file", () => {
  const folder = folderWith({
    "tally.implementation.ts": 'import { helper } from "./helper.ts";\nexport const one = helper;\n',
    "helper.ts": 'import { deeper } from "./deeper.ts";\nexport const helper = deeper;\nexport const all = globalThis;\n',
    "deeper.ts": "export const deeper = 1;\nexport const at = (value: Record<string, number>, key: string) => value[key];\n",
  });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [`${join(folder, "helper.ts")}:3`, `${join(folder, "deeper.ts")}:2`]);
});

test("an import of the implementation of another contract is refused, also in a helper, and that file is not read", () => {
  const folder = folderWith({
    "tally.implementation.ts": 'import type { Loan } from "./rental.implementation.ts";\nimport { helper } from "./helper.ts";\nimport { days } from "./rental.implementation.ts";\nexport const one = (loan: Loan) => days(helper(loan));\n',
    "helper.ts": 'export { days } from "../lodge/lodge.implementation.ts";\nimport { one } from "./tally.implementation.ts";\nexport const helper = one;\n',
    "rental.implementation.ts": "export type Loan = string;\nexport const days = Date.now;\n",
  });
  const { files, impure } = readByGate(join(folder, "tally.implementation.ts"));
  assert.deepEqual(files, [join(folder, "tally.implementation.ts"), join(folder, "helper.ts")]);
  assert.deepEqual(impure, [
    { place: `${join(folder, "tally.implementation.ts")}:3`, found: '"./rental.implementation.ts"' },
    { place: `${join(folder, "helper.ts")}:1`, found: '"../lodge/lodge.implementation.ts"' },
  ]);
  assert.deepEqual(impure.map(({ found }) => impureTold(found)), ["rental", "lodge"].map((domain) => ({
    message: "Must not import the implementation of another contract, because the scenarios of this contract would then judge its code",
    fix: `Make the function an operation of that contract, and import it from ${domain}.generated.ts`,
  })));
});

test("a module that two files import is checked once", () => {
  const folder = folderWith({
    "tally.implementation.ts": 'import { helper } from "./helper.ts";\nimport { deeper } from "./deeper.ts";\nexport const one = helper + deeper;\n',
    "helper.ts": 'import { deeper } from "./deeper.ts";\nexport const helper = deeper;\n',
    "deeper.ts": "export const deeper = Date.now();\n",
  });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [`${join(folder, "deeper.ts")}:1`]);
});

test("a file that URN Smith writes or ships is trusted and not checked", () => {
  const impure = 'import { readFileSync } from "node:fs";\nexport const text = readFileSync("x", "utf8");\n';
  const folder = folderWith({
    "tally.implementation.ts": ['import "./runtime.ts";', 'import "./core.implementation.ts";', 'import "./i-regexp.ts";', 'import "./tz-version.ts";', 'import "./case-folding.generated.ts";', 'import "./yaml.ts";', 'import "./tally.generated.ts";', 'export * from "./other.generated.ts";', ""].join("\n"),
    ...Object.fromEntries(["runtime.ts", "core.implementation.ts", "i-regexp.ts", "tz-version.ts", "case-folding.generated.ts", "yaml.ts", "tally.generated.ts", "other.generated.ts"].map((name) => [name, impure])),
  });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), []);
});

test("a file named as a shipped file outside the folder of the implementation is checked", () => {
  const folder = folderWith({ "tally.implementation.ts": 'import { now } from "./nested/runtime.ts";\nexport const one = now;\n' });
  const nested = join(folder, "nested");
  mkdirSync(nested);
  writeFileSync(join(nested, "runtime.ts"), "export const now = Date.now();\n");
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [`${join(nested, "runtime.ts")}:1`]);
});

test("an implementation that is not there has no problem of purity", () => {
  const folder = folderWith({});
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), []);
});

test("each implementation that URN Smith and its tools ship uses only the pure subset", () => {
  const root = fileURLToPath(new URL("../../../../", import.meta.url));
  const tools = readdirSync(join(root, "tools"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).flatMap((tool) => readdirSync(join(root, "tools", tool)).filter((file) => file.endsWith(".implementation.ts") && file !== "core.implementation.ts").map((file) => join(root, "tools", tool, file)));
  const contracts = join(root, "products/urn-smith/src/contracts");
  const cores = [...tools, join(contracts, "contract-checking.implementation.ts"), join(contracts, "scenario-checking.implementation.ts"), join(contracts, "command-line.implementation.ts")];
  assert.equal(tools.length, 10);
  for (const core of cores) assert.deepEqual(impurePlaces(core), [], core);
});

test("a number key is allowed when its type comes from another file", () => {
  const folder = folderWith({
    "tally.generated.ts": "export interface TallyImplementation { item: (input: { list: string[]; index: number; key: string }) => string | undefined }\n",
    "tally.implementation.ts": 'import type { TallyImplementation } from "./tally.generated.ts";\nexport const implementation: TallyImplementation = {\n  item: ({ list, index }) => list[index],\n};\nexport const other: TallyImplementation = {\n  item: ({ list, key }) => list[key],\n};\n',
  });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [`${join(folder, "tally.implementation.ts")}:6`]);
});

test("each place that breaks the subset names the code that it found, on one short line", () => {
  const long = `Math.pow(${"1 + ".repeat(40)}1, 2)`;
  const lines = ["export const a = () => Math.sumPrecise([1]);", "export const b = (value: Record<string, number>, key: string) => value[key];", "export const c = (list: number[], index: number) => list.at(", "  index,", ");", `export const d = (value: Record<string, number>, key: string) => value[key + "${"x".repeat(100)}"];`, `export const e = () => ${long};`, ""];
  const folder = folderWith({ "tally.implementation.ts": lines.join("\n") });
  const found = readByGate(join(folder, "tally.implementation.ts")).impure.map((each) => each.found);
  assert.deepEqual(found.slice(0, 3), ["Math.sumPrecise", "value[key]", "list.at( index, )"]);
  assert.match(found[3] ?? "", /^value\[key \+ "x+…$/u);
  assert.equal(found[3]?.length, 60);
  assert.equal(found[4], "Math.pow");
});
