import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { coreModel, buildModels } from "../model/normalize.ts";
import { buildContractSet } from "../shell/build.ts";
import { readByGate, sourcesFrom } from "../shell/implementation-files.ts";
import { everyCommand } from "../shell/tally.ts";
import { forcedTypesIn, misfitsIn, type TypePlace } from "./types.ts";

const definition = (name: string, type: string, rest = "none"): string => `  ${name}:
    description: A ${name}
    intent: Tries the types
    type: ${type}
    type-parameters: none
    rules: ${rest}
`;

const object = (name: string, properties: Record<string, string>, required: string[]): string => `  ${name}:
    description: A ${name}
    intent: Tries the types
    type: object
    type-parameters: none
    properties:
${Object.entries(properties).map(([key, type]) => `      ${key}: ${type}`).join("\n")}
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
${required.map((key) => `            - ${key}`).join("\n")}
`;

const own = (name: string): string => `urn:demo:bill:definition:${name}`;

const operation = (name: string, output: string, value: string): string => `  ${name}:
    description: Gives ${name}
    intent: Tries the types
    type-parameters: none
    input: ${own("split")}
    rules: none
    outputs:
      - ${output}:
          when: always
          value: ${value}
          rules: none
`;

const CONTRACT = `contract:
  namespace: demo
  domain: bill
  version: 0.1.0
  description: Splits a bill
  intent: Tries the types of an implementation
uses:
  urn:urn-smith:core: 0.1.0
definitions:
${definition("cents", "decimal")}${definition("people", "decimal")}${definition("note", "string")}${definition("title", "string")}${definition("paid", "boolean")}${definition("open", "boolean")}${definition("mood", "string", "\n      - urn:urn-smith:core:rule:one-of-choices:\n          choices:\n            - good\n            - bad")}  notes:
    description: The notes
    intent: Tries the types
    type: array
    type-parameters: none
    items: ${own("note")}
    rules: none
  remarks:
    description: The remarks
    intent: Tries the types
    type: array
    type-parameters: none
    items: ${own("note")}
    rules: none
  amounts:
    description: An amount of each name
    intent: Tries the types
    type: map
    type-parameters: none
    keys: string
    values: ${own("cents")}
    rules: none
  debts:
    description: A debt of each name
    intent: Tries the types
    type: map
    type-parameters: none
    keys: string
    values: ${own("cents")}
    rules: none
${object("split", { total: own("cents"), people: own("people"), note: own("note"), title: own("title"), paid: own("paid"), open: own("open"), mood: own("mood"), notes: own("notes"), remarks: own("remarks"), amounts: own("amounts") }, ["total", "people", "note", "title", "paid", "open", "mood", "notes", "remarks", "amounts"])}${object("line", { total: own("cents"), people: own("people"), note: own("note") }, ["total", "people"])}${object("priced-line", { total: own("cents"), people: own("people"), note: own("note"), price: own("cents") }, ["total", "people", "price"])}rules: none
operations:
${operation("share", "share", own("cents"))}${operation("say", "note", own("note"))}${operation("pay", "paid", own("paid"))}${operation("feel", "mood", own("mood"))}${operation("collect", "notes", own("notes"))}${operation("price", "line", own("priced-line"))}${operation("owe", "debts", own("debts"))}`;

const FILE = "bill.implementation.ts";
const folder = mkdtempSync(join(tmpdir(), "types-"));
const built = buildContractSet([{ name: "bill.contract.yaml", text: CONTRACT }], folder);
assert.deepEqual(built.lines, []);
const STARTER = readFileSync(join(folder, FILE), "utf8");
const model = buildModels([{ name: "bill.contract.yaml", text: CONTRACT }]).models!["bill.contract.yaml"]!;
const byUrn = new Map([[model.contract.urn, model], ["urn:urn-smith:core", coreModel()]]);

after(() => rmSync(folder, { recursive: true, force: true }));

const PLAIN: Record<string, string> = {
  share: '({ total, people }) => total.divide(people, 0, "up")',
  say: "({ note }) => `${note}!`",
  pay: "({ paid }) => !paid",
  feel: '() => "good"',
  collect: "({ note }) => [note, `${note}?`]",
  price: "({ total, people }) => ({ total, people, price: total.multiply(people) })",
  owe: "({ total }) => ({ ann: total })",
};

const TYPES = 'import type { BillImplementation, Cents, Note, Paid, People, SplitFields, UncheckedCents, UncheckedLine, UncheckedPaid } from "./bill.generated.ts";';

const written = (changed: Record<string, string> = {}, helpers = "", declared = ": BillImplementation"): string =>
  [TYPES, 'import { Decimal, isRecord } from "./runtime.ts";', helpers, `export const implementation${declared} = {`, ...Object.entries({ ...PLAIN, ...changed }).map(([name, code]) => `  ${name}: ${code},`), "};", ""].join("\n");

const found = (text: string, helper?: string): { misfits: TypePlace[]; forced: TypePlace[] } => {
  const start = join(folder, FILE);
  writeFileSync(start, text);
  if (helper !== undefined) writeFileSync(join(folder, "helper.ts"), helper);
  const sources = sourcesFrom(start);
  const read = readByGate(start, sources);
  return { misfits: misfitsIn({ model, byUrn, start, generated: read.generated, folder: "bill" }, read.written, read.program()), forced: forcedTypesIn(read.written, sources) };
};

const misfit = (...given: Parameters<typeof found>): Partial<TypePlace> => {
  const { misfits } = found(...given);
  assert.equal(misfits.length, 1, JSON.stringify(misfits, null, 1));
  return misfits[0]!;
};

const fits = (...given: Parameters<typeof found>): void => assert.deepEqual(found(...given).misfits, []);

test("plain values of each type and the starter file fit", () => {
  assert.deepEqual(found(written()), { misfits: [], forced: [] });
  assert.deepEqual(found(STARTER), { misfits: [], forced: [] });
});

test("a value that is already checked as its own type fits", () => {
  fits(written({ share: "({ total }) => total", say: "({ note }) => note", pay: "({ paid }) => paid", feel: "({ mood }) => mood", collect: "({ notes }) => notes" }));
});

test("a value that is checked as another type is refused, also with no Valibot near the folder", () => {
  const swaps: [string, string, string, string][] = [["share", "people", "cents", "people"], ["say", "title", "note", "title"], ["pay", "open", "paid", "open"], ["feel", "note", "mood", "note"], ["collect", "remarks", "notes", "remarks"]];
  for (const [name, property, wanted, given] of swaps) assert.equal(misfit(written({ [name]: `({ ${property} }) => ${property}` })).message, `Must be ${wanted}, not ${given}`);
});

test("a copy of an object or a map fits another type, and the labels in it still count", () => {
  fits(written({ price: "({ total, people }) => { const line: UncheckedLine = { total, people }; return { ...line, price: total }; }", owe: "({ amounts, total }) => ({ ...amounts, ann: total })" }));
  assert.equal(misfit(written({ price: "({ total, people }) => ({ total: people, people, price: total })" })).message, "Must be cents, not people");
  assert.equal(misfit(written({ owe: "({ people }) => ({ ann: people })" })).message, "Must be cents, not people");
});

test("each mistake has its message, its fix, and the text of TypeScript", () => {
  const { path, ...label } = misfit(written({ share: "({ people }) => people" }));
  assert.equal(path, join(folder, FILE));
  assert.deepEqual(label, {
    line: 5,
    message: "Must be cents, not people",
    found: "Type 'People' is not assignable to type 'UncheckedCents'.",
    fix: 'Give a value of cents, or check this one with parseOrFail(CentsSchema, people, "urn:demo:bill:operation:share")',
  });
  const told = (...given: Parameters<typeof found>): unknown[] => {
    const { line, message, fix } = misfit(...given);
    return [line, message, fix];
  };
  assert.deepEqual(told(written({}, "const twice = (value: Decimal): Cents => value.add(value);")), [3, "Must be a checked cents, and nothing has checked this value yet", "Check the value with parseOrFail(CentsSchema, value.add(value), operation), or write UncheckedCents as the type of a function that gets it"]);
  assert.deepEqual(told(written({ price: "({ total, people }) => ({ total, people })" })), [10, "Must have price", "Add price"]);
  assert.deepEqual(told(written({ price: "() => ({})" })), [10, "Must have total, people, price", "Add total, people, price"]);
  assert.deepEqual(told(written({}, "const line = (total: Cents, people: SplitFields[\"people\"]): UncheckedLine => ({ total, people, colour: 1 });")), [3, "Must not have colour", "Remove colour, or add it to the definition in the contract and run urn-smith generate code"]);
  assert.deepEqual(told(written({ other: "() => 1" })), [12, "Must not have other", "Remove other, or add it to the operations of the contract and run urn-smith generate code"]);
  assert.deepEqual(told(written({}, "enum Kind { A }")), [3, "Must use only types that disappear when the code runs", "Use a text or a union in place of the enum"]);
  assert.deepEqual(told(written({}, "const a = <const>[1];")).at(-1), "Write as const after the value in place of <const>");
  assert.deepEqual(told(written({}, "const a = (x: Decimal) => <Cents>x;")).at(-1), "Remove the cast");
  assert.deepEqual(told(written({}, "namespace Kinds { export const a = 1; }")).at(-1), "Write plain functions and constants in its place");
  assert.deepEqual(told(written({}, "const not = (value: UncheckedPaid): Paid => !value;")).slice(1), ["Must be a checked paid, and nothing has checked this value yet", "Check the value with parseOrFail(PaidSchema, !value, operation), or write UncheckedPaid as the type of a function that gets it"]);
  assert.deepEqual(told(written({ share: "({ total }) => nothing(total)" })), [5, undefined, undefined]);
  assert.deepEqual(told(written({ share: '() => "1"' })), [5, undefined, undefined]);
  assert.deepEqual(told(written({}, 'const text = (): Note => "a";')).slice(1), ["Must be a checked note, and nothing has checked this value yet", 'Check the value with parseOrFail(NoteSchema, "a", operation), or write UncheckedNote as the type of a function that gets it']);
});

test("two values of different definitions that a line compares get a fix in the contract, with the command", () => {
  const FIX = "Change the contract, and not this line: of cents and people, let the one that allows fewer values narrow the other, with the URN of the other as its type. Then run urn-smith generate code --out bill bill";
  for (const [compared, message] of [["note === title", "note with title"], ["title !== note", "title with note"], ["note > title", "note with title"]] as const) {
    const told = misfit(written({}, `const same = (note: Note, title: SplitFields["title"]): boolean => ${compared};`));
    assert.deepEqual([told.message, told.fix], [`Must compare two values of the same definition, and not ${message}`, FIX.replace("cents and people", "note and title")]);
  }
  const mixed = misfit(written({}, 'const same = (note: Note, paid: Paid): boolean => note === "a" && paid === note;'));
  assert.equal(mixed.message, "Must compare two values of the same definition, and not paid with note");
});

test("the call that checks a value names a long value and a place outside an operation in general words", () => {
  const long = "people.add(people).add(people).add(people).add(people)";
  const fixOf = (...given: Parameters<typeof found>): string => misfit(...given).fix ?? "";
  assert.match(fixOf(written({ share: `({ people }) => { const all = people; return all; }` })), /parseOrFail\(CentsSchema, all, "urn:demo:bill:operation:share"\)/u);
  assert.match(fixOf(written({ price: "({ total, people }) => ({ total: people, people, price: total })" })), /parseOrFail\(CentsSchema, people, "urn:demo:bill:operation:price"\)/u);
  assert.match(fixOf(written({}, `const all = (people: People): Cents => ${long};`)), /parseOrFail\(CentsSchema, value, operation\)/u);
});

test("the call of the fix, pasted over the value, makes the line fit", () => {
  const fix = misfit(written({ share: "({ people }) => people" })).fix ?? "";
  const call = /parseOrFail\(.*\)$/u.exec(fix)?.[0] ?? "";
  const pasted = written({ share: `({ people }) => ${call}` }).replace('import { ', 'import { parseOrFail } from "./runtime.ts";\nimport { CentsSchema } from "./bill.generated.ts";\nimport { ');
  assert.deepEqual(found(pasted), { misfits: [], forced: [] }, pasted);
});

test("the text of TypeScript is cut at 200 characters", () => {
  const { found: text = "" } = misfit(written({ share: `() => ({ ${Array.from({ length: 40 }, (_, index) => `name${String(index)}: 1`).join(", ")} })` }));
  assert.equal(text.length, 200);
  assert.ok(text.endsWith("…"));
});

test("an implementation without its declared type is refused when it does not fit", () => {
  const message = "Must have the type BillImplementation";
  const input = (code: string, names: string): string => code.replace(`({ ${names} })`, `({ ${names} }: SplitFields)`);
  const typed = Object.fromEntries(Object.entries(PLAIN).map(([name, code]) => [name, input(code, /^\(\{ (.*?) \}\)/u.exec(code)?.[1] ?? "")]));
  fits(written(typed, "", ""));
  const wrong = misfit(written({ ...typed, share: "({ people }: SplitFields) => people" }, "", ""));
  assert.deepEqual([wrong.line, wrong.message, wrong.fix], [4, message, "Write export const implementation: BillImplementation"]);
  assert.equal(misfit(written({}, "", "")).message, message);
});

test("each form of a forced type is refused with its fix, once for each line", () => {
  const plain = "Write the plain value without the cast, and run check types again. When the value has another type, it gives the call that checks the value";
  const typed = "Write the type of the value, or unknown";
  const comment = "Remove the comment, and fix the line that it hides";
  const promise = "Remove the promise, and read an unknown value with isRecord and valueOf from the runtime";
  const forms: [string, string, string][] = [
    ["const a = (x: Decimal) => x as Cents;", plain, "x as Cents"],
    ["const a = (x: Decimal) => x as unknown as Cents;", plain, "x as unknown as Cents"],
    ["const a = (x: Decimal) => <Cents>x;", plain, "<Cents>x"],
    ["const a = (x: any) => x;", typed, "any"],
    ["const a: Record<string, any> = {};", typed, "any"],
    ["// @ts-ignore", comment, "@ts-ignore"],
    ["/* @ts-ignore */", comment, "@ts-ignore"],
    ["/** @ts-ignore */", comment, "@ts-ignore"],
    ["const a = 1; // @ts-expect-error", comment, "@ts-expect-error"],
    ["const a = (x: unknown): x is Cents => x instanceof Decimal;", promise, "x is Cents"],
    ["function a(x: unknown): asserts x is Cents {}", promise, "asserts x is Cents"],
  ];
  for (const [code, fix, cause] of forms) assert.deepEqual(found(written({}, code)).forced, [{ path: join(folder, FILE), line: 3, fix, cause }], code);
  assert.deepEqual(found(`// @ts-nocheck\n${written()}`).forced.map(({ line, fix, cause }) => [line, fix, cause]), [[1, comment, "@ts-nocheck"]]);
});

test("the forms that force nothing are allowed, also when a text or a comment names a forced type", () => {
  for (const code of [
    "const a = [1] as const;",
    "const a = { b: 1 } satisfies object;",
    'import { Failure as Stop } from "./runtime.ts";',
    'import * as rt from "./runtime.ts";',
    "const a = (list: string[]): string => list[0]!;",
    'const a = "x as any, <any>x, // @ts-ignore";',
    "const a = `\n// @ts-ignore\n`;",
    "// Write no x as any, and no @ts-ignore",
    "const a = (x: unknown): boolean => isRecord(x);",
  ]) assert.deepEqual(found(written({}, code)), { misfits: [], forced: [] }, code);
});

test("a problem in an imported file is reported in that file, and the files of build are never reported", () => {
  const helper = 'import type { Cents } from "./bill.generated.ts";\nimport type { Decimal } from "./runtime.ts";\nexport const one = (x: Decimal): Cents => x;\nexport const two = (x: Decimal) => x as Cents;\n';
  const { misfits, forced } = found(written({ share: "({ total }) => two(one(total))" }, 'import { one, two } from "./helper.ts";'), helper);
  assert.deepEqual([...misfits, ...forced].map(({ path, line }) => [path, line]), [[join(folder, "helper.ts"), 3], [join(folder, "helper.ts"), 4]]);
});

test("a type that does not fit, a forced type and impure code are each found, and a wrong type does not stop the scenarios", () => {
  writeFileSync(join(folder, "bill.contract.yaml"), CONTRACT);
  writeFileSync(join(folder, FILE), written({ share: "({ people }) => people", say: "({ note }) => note as never", pay: "() => Date.now() > 1" }));
  mkdirSync(join(folder, "bill.features"));
  writeFileSync(join(folder, "bill.features", "pay.feature"), "Feature: pay\n");
  const { status, stdout } = everyCommand(folder);
  assert.equal(status, 1);
  const rules = stdout.split("\n").flatMap((line) => {
    const rule = /^(.*) error: breaks urn:urn-smith:scenario-checking:rule:(.*)$/u.exec(line);
    return rule === null ? [] : [`${rule[1]!} ${rule[2]!}`];
  });
  const place = join(folder, FILE);
  assert.deepEqual(rules.filter((rule) => rule.startsWith(place)), [`${place}:5 implementation-fits-types`, `${place}:6 unforced-types`, `${place}:7 pure-implementation`]);
  assert.doesNotMatch(stdout, /implementation-present|implementation-returns/u);
});
