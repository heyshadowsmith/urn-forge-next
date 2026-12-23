import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { impurePlaces } from "./purity.ts";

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
  ["a computed member access", "export const at = (value: Record<string, number>, key: string) => value[key];"],
  ["an optional computed member access", "export const first = (value?: number[]) => value?.[0];"],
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

test("an implementation is refused once at each line that breaks the subset, in the order of the lines", () => {
  const core = ["export const a = (value: number[]) => value[0];", "export const b = 1;", "export const c = () => Date.now() + Math.random();", ""].join("\n");
  const folder = folderWith({ "tally.implementation.ts": core });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [1, 3].map((line) => `${join(folder, "tally.implementation.ts")}:${String(line)}`));
});

test("a relative module that the implementation imports is checked, and its problem is reported in that file", () => {
  const folder = folderWith({
    "tally.implementation.ts": 'import { helper } from "./helper.ts";\nexport const one = helper;\n',
    "helper.ts": 'import { deeper } from "./deeper.ts";\nexport const helper = deeper;\nexport const all = globalThis;\n',
    "deeper.ts": "export const deeper = 1;\nexport const at = (value: number[]) => value[0];\n",
  });
  assert.deepEqual(impurePlaces(join(folder, "tally.implementation.ts")), [`${join(folder, "helper.ts")}:3`, `${join(folder, "deeper.ts")}:2`]);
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
  const cores = [...tools, join(contracts, "contract-checking.implementation.ts"), join(contracts, "scenario-checking.implementation.ts")];
  assert.equal(tools.length, 9);
  for (const core of cores) assert.deepEqual(impurePlaces(core), [], core);
});
