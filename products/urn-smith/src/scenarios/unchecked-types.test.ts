import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { built, modelsOf, removeBuilt, SETS } from "../shell/agreement.ts";
import { buildContractSet } from "../shell/build.ts";
import { readByGate, sourcesFrom } from "../shell/implementation-files.ts";
import { GENERATED } from "../shell/tally.ts";
import { forcedTypesIn, misfitsIn } from "./types.ts";

const CORE = "urn:urn-smith:core";
const about = { description: "A part of the kinds", intent: "Tries each kind of type" };
const required = (...names: string[]) => [{ [`${CORE}:rule:required-properties`]: { properties: names } }];
const part = (type: unknown, rest: Record<string, unknown> = {}) => ({ ...about, type, "type-parameters": "none", rules: "none", ...rest });
const kinds = (name: string): string => `urn:demo:kinds:definition:${name}`;
const output = (name: string, value: unknown, when = "always") => ({ [name]: { value, rules: "none", when } });
const operation = (...outputs: Record<string, unknown>[]) => ({ ...about, "type-parameters": "none", input: kinds("given"), outputs, rules: "none" });
const contract = (domain: string, uses: Record<string, string> | "none", definitions: Record<string, unknown>, operations: unknown) => ({
  contract: { namespace: "demo", domain, version: "0.1.0", ...about },
  uses,
  definitions,
  rules: "none",
  operations,
});

const PARTS = contract("parts", "none", { tag: part("string"), tags: part("array", { items: "urn:demo:parts:definition:tag" }) }, "none");

const KINDS = contract("kinds", { [CORE]: "0.1.0", "urn:demo:parts": "0.1.0" }, {
  cents: part("decimal"),
  "small-cents": part(kinds("cents"), { rules: [{ [`${CORE}:rule:at-most-bound`]: { bound: 100 } }] }),
  note: part("string"),
  paid: part("boolean"),
  line: part("object", { properties: { total: kinds("cents"), note: kinds("note") }, rules: required("total") }),
  "noted-line": part(kinds("line"), { rules: required("note") }),
  lines: part("array", { items: kinds("line") }),
  ledger: part("map", { keys: "string", values: kinds("cents") }),
  circle: part("object", { properties: { radius: kinds("cents") }, rules: required("radius") }),
  square: part("object", { properties: { side: kinds("cents") }, rules: required("side") }),
  shape: part("union", { variants: { circle: kinds("circle"), square: kinds("square") } }),
  box: part("object", { "type-parameters": { t: "any" }, properties: { content: "t" }, rules: required("content") }),
  shelf: part("map", { "type-parameters": { t: "any" }, keys: "string", values: "t" }),
  pile: part("array", { "type-parameters": { t: "any" }, items: "t" }),
  tree: part("object", { properties: { name: "string", kids: { [kinds("pile")]: { t: kinds("tree") } } }, rules: required("name") }),
  given: part("object", { properties: { cents: kinds("cents"), note: kinds("note"), line: kinds("line"), tag: "urn:demo:parts:definition:tag" }, rules: required("cents", "note", "line", "tag") }),
}, {
  cents: operation(output("result", kinds("cents"))),
  small: operation(output("result", kinds("small-cents"))),
  note: operation(output("result", kinds("note"))),
  paid: operation(output("result", kinds("paid"))),
  line: operation(output("result", kinds("line"))),
  noted: operation(output("result", kinds("noted-line"))),
  lines: operation(output("result", kinds("lines"))),
  ledger: operation(output("result", kinds("ledger"))),
  shape: operation(output("result", kinds("shape"))),
  box: operation(output("result", { [kinds("box")]: { t: kinds("cents") } })),
  shelf: operation(output("result", { [kinds("shelf")]: { t: kinds("line") } })),
  pile: operation(output("result", { [kinds("pile")]: { t: { [kinds("box")]: { t: kinds("note") } } } })),
  tree: operation(output("result", kinds("tree"))),
  tag: operation(output("result", "urn:demo:parts:definition:tag")),
  tags: operation(output("result", "urn:demo:parts:definition:tags")),
  "is-noted": operation(output("result", "boolean")),
  pick: operation(output("noted", kinds("noted-line"), "urn:demo:kinds:operation:is-noted"), output("plain", kinds("line"), "otherwise")),
});

const PLAIN: Record<string, string> = {
  cents: '({ cents }) => cents.add(Decimal.of("1"))',
  small: "({ cents }) => cents",
  note: "({ note }) => note.trim()",
  paid: '({ note }) => note === "paid"',
  line: "({ line, cents }) => ({ ...line, total: cents.negate() })",
  noted: "({ line }) => ({ ...line, note: `${line.note ?? \"\"}!` })",
  lines: "({ line, cents }) => [line, { total: cents }]",
  ledger: "({ cents }) => ({ ann: cents, bob: cents.negate() })",
  shape: '({ cents, note }) => (note === "round" ? { kind: "circle", radius: cents } : { kind: "square", side: cents.negate() })',
  box: "({ cents }) => ({ content: cents.negate() })",
  shelf: "({ line, cents }) => ({ one: line, two: { total: cents.negate() } })",
  pile: "({ note }) => [{ content: note }, { content: `${note}!` }]",
  tree: '({ note }) => ({ name: note, kids: [{ name: "leaf" }, { name: "twig", kids: [{ name: "bud" }] }] })',
  tag: "({ tag }) => tag.toUpperCase()",
  tags: "({ tag, note }) => [tag, note.trim()]",
  isNoted: "({ line }) => line.note !== undefined",
  pick: "{ noted: ({ line }) => ({ ...line, note: \"yes\" }), plain: ({ line }) => line }",
};

mkdirSync(GENERATED, { recursive: true });
const folder = mkdtempSync(join(GENERATED, "kinds-"));
const files = [PARTS, KINDS].map((given) => ({ name: join(folder, `${given.contract.domain}.contract.yaml`), text: stringify(given, { aliasDuplicateObjects: false }) }));
for (const { name, text } of files) writeFileSync(name, text);

after(() => {
  rmSync(folder, { recursive: true, force: true });
  removeBuilt();
});

const problemsIn = (out: string): string[] => {
  const { models, byUrn } = modelsOf(out);
  return models.flatMap((model) => {
    const start = join(out, `${model.contract.domain}.implementation.ts`);
    const sources = sourcesFrom(start);
    if (!sources.has(start)) return [];
    const { written, program, generated } = readByGate(start, sources);
    return [...misfitsIn({ model, byUrn, start, generated }, written, program()), ...forcedTypesIn(written, sources)].map((found) => JSON.stringify(found));
  });
};

test("a plain implementation of each kind of type fits, with nothing forced", () => {
  writeFileSync(join(folder, "kinds.implementation.ts"), ['import type { KindsImplementation } from "./kinds.generated.ts";', 'import { Decimal } from "./runtime.ts";', "", "export const implementation: KindsImplementation = {", ...Object.entries(PLAIN).map(([name, code]) => `  ${name}: ${code},`), "};", ""].join("\n"));
  assert.deepEqual(buildContractSet(files, folder).lines, []);
  assert.deepEqual(problemsIn(folder), []);
});

test("each definition has the unchecked type of its kind", () => {
  const text = readFileSync(join(folder, "kinds.generated.ts"), "utf8");
  for (const declared of [
    'export type UncheckedCents = rt.Decimal & Partial<v.Brand<"urn:demo:kinds:definition:cents">>;',
    'export type UncheckedNote = string & Partial<v.Brand<"urn:demo:kinds:definition:note">>;',
    'export type UncheckedPaid = boolean & Partial<v.Brand<"urn:demo:kinds:definition:paid">>;',
    "export type UncheckedLine = {\n  total: UncheckedCents;\n  note?: UncheckedNote;\n};",
    'export type UncheckedLines = ReadonlyArray<UncheckedLine> & Partial<v.Brand<"urn:demo:kinds:definition:lines">>;',
    "export type UncheckedLedger = { [key: string]: UncheckedCents };",
    'export type UncheckedShape = (({ kind: "circle" } & UncheckedCircle) | ({ kind: "square" } & UncheckedSquare));',
    "export type UncheckedSmallCents = UncheckedCents;",
    'export type UncheckedNotedLine = UncheckedLine & Required<Pick<UncheckedLine, "note">>;',
    "export interface UncheckedBox<T> {\n  content: T;\n}",
    "export interface UncheckedShelf<T> { [key: string]: T }",
    'export interface UncheckedPile<T> extends ReadonlyArray<T>, Partial<v.Brand<"urn:demo:kinds:definition:pile">> {}',
    "  tag(input: GivenFields): parts.UncheckedTag;",
  ]) assert.ok(text.includes(declared), declared);
  assert.ok(text.includes("/** A part of the kinds, before URN Smith checks it */"));
});

test("each generated function checks the value that the implementation gives", async () => {
  const wrong = "() => JSON.parse('[[1]]')";
  const members = Object.entries(PLAIN).map(([name, code]) => `  ${name}: ${name === "isNoted" ? code : name === "pick" ? `{ noted: ${wrong}, plain: ${wrong} }` : wrong},`);
  writeFileSync(join(folder, "kinds.implementation.ts"), ['import type { KindsImplementation } from "./kinds.generated.ts";', "", "export const implementation: KindsImplementation = {", ...members, "};", ""].join("\n"));
  const kindsModule = (await import(pathToFileURL(join(folder, "kinds.generated.ts")).href)) as Record<string, (input: unknown) => unknown>;
  const { setFullChecks } = (await import(pathToFileURL(join(folder, "runtime.ts")).href)) as { setFullChecks: (on: boolean) => void };
  setFullChecks(true);
  const given = (note?: string) => ({ cents: 1, note: "a", tag: "t", line: { total: 1, ...(note === undefined ? {} : { note }) } });
  for (const name of Object.keys(PLAIN).filter((each) => each !== "isNoted")) {
    assert.throws(() => kindsModule[name]?.(given()), { name: "Failure" }, name);
    assert.throws(() => kindsModule[name]?.(given("b")), { name: "Failure" }, name);
  }
});

for (const [name, contracts] of SETS) {
  test(`each implementation of ${name} fits its types, with nothing forced`, () => assert.deepEqual(problemsIn(name === "src/contracts" ? join(import.meta.dirname, "../contracts") : built(contracts)), []));
}
