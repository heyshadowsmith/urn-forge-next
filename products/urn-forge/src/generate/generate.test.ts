import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildDomain } from "../emit/domain/build.ts";
import { pascal } from "../emit/domain/names.ts";
import type * as Runtime from "../emit/domain/runtime.ts";
import type { DomainModel } from "../model/model.ts";
import { buildModels, checkingModel, coreModel, scenarioModel } from "../model/normalize.ts";
import { type Edge, edgesOf, plainOf, sampleOf } from "./generate.ts";

const EDGES = fileURLToPath(new URL("../../fixtures/edges/edges.contract.yaml", import.meta.url));
const EXAMPLES = fileURLToPath(new URL("../../../../examples/", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const SHIPPED = fileURLToPath(new URL("../emit/domain/", import.meta.url));
const CORE = "urn:urn-forge:core:rule:";
const ACME = "urn:acme:edges:definition:";
const STANDARD = [
  "enum",
  "minimum",
  "exclusive-minimum",
  "maximum",
  "exclusive-maximum",
  "scale",
  "multiple-of",
  "min-length",
  "max-length",
  "min-items",
  "max-items",
  "unique-items",
  "min-entries",
  "max-entries",
  "required",
];

const files = [
  { name: "edges.contract.yaml", text: readFileSync(EDGES, "utf8") },
  ...readdirSync(EXAMPLES)
    .filter((file) => file.endsWith(".contract.yaml"))
    .map((file) => ({ name: file, text: readFileSync(join(EXAMPLES, file), "utf8") })),
];
const built = buildModels(files).models ?? {};
const models = new Map([coreModel(), checkingModel(), scenarioModel(), ...Object.values(built)].map((model) => [model.contract.urn, model]));

mkdirSync(GENERATED, { recursive: true });
const out = mkdtempSync(join(GENERATED, "edges-"));
after(() => {
  rmSync(out, { recursive: true, force: true });
});
assert.equal(buildDomain(files, out).failed, false);

const text = (value: string): string => value;
const plain = (value: Parameters<typeof plainOf>[0] | undefined): unknown => (value === undefined ? undefined : plainOf(value, text));
const shown = (edges: Edge[]): Record<string, [unknown, unknown]> =>
  Object.fromEntries(edges.map((edge) => [`${edge.rule.replace(CORE, "")} ${JSON.stringify(edge.path)}`, [plain(edge.accepted), plain(edge.refused)]]));
const edgesOfDefinition = (name: string): Record<string, [unknown, unknown]> => shown(edgesOf(models, { ref: `${ACME}${name}`, arguments: {} }));

test("a decimal gives its edge at each bound, on the step of its scale", () => {
  assert.deepEqual(edgesOfDefinition("whole"), { "minimum []": ["0", "-1"], "scale []": ["1", "0.1"] });
  assert.deepEqual(edgesOfDefinition("cents"), { "maximum []": ["10", "10.01"], "scale []": ["0.01", "0.001"] });
});

test("a decimal with no scale steps by the last digit of its bound", () => {
  assert.deepEqual(edgesOfDefinition("above-half"), { "exclusive-minimum []": ["0.6", "0.5"] });
  assert.deepEqual(edgesOfDefinition("below-one"), { "exclusive-maximum []": ["0", "1"] });
});

test("a multiple-of steps by its factor, so the edge of a bound is a multiple", () => {
  assert.deepEqual(edgesOfDefinition("fives"), { "multiple-of []": ["5", "6"], "minimum []": ["5", "0"] });
});

test("an enum gives its first choice, and a value next to it that is not a choice", () => {
  assert.deepEqual(edgesOfDefinition("size"), { "enum []": ["38", "39"] });
  assert.deepEqual(edgesOfDefinition("color"), { "enum []": ["red", "a"] });
  assert.deepEqual(edgesOfDefinition("on"), { "enum []": [true, false] });
});

test("a text gives its edge at each length", () => {
  assert.deepEqual(edgesOfDefinition("name"), { "min-length []": ["a", ""], "max-length []": ["aaa", "aaaa"] });
});

test("a list gives its edge at each size, a repeated item, and the edges of its first item", () => {
  assert.deepEqual(edgesOfDefinition("names"), {
    "min-items []": [["a"], []],
    "max-items []": [
      ["a", "b"],
      ["a", "b", "c"],
    ],
    "unique-items []": [
      ["a", "b"],
      ["a", "a"],
    ],
    "min-length [0]": [["a"], [""]],
    "max-length [0]": [["aaa"], ["aaaa"]],
  });
});

test("a map gives its edge at each size, and the edges of its first key and its first value", () => {
  assert.deepEqual(edgesOfDefinition("prices"), {
    "min-entries []": [{ a: "0" }, {}],
    "max-entries []": [
      { a: "0", b: "0" },
      { a: "0", b: "0", c: "0" },
    ],
    'min-length [""]': [{ a: "0" }, { "": "0" }],
    'max-length ["aaaa"]': [{ aaa: "0" }, { aaaa: "0" }],
    'maximum ["a"]': [{ a: "10" }, { a: "10.01" }],
    'scale ["a"]': [{ a: "0.01" }, { a: "0.001" }],
  });
});

test("an object gives a value with each property, one without each required property, and the edges of each property", () => {
  assert.deepEqual(plain(sampleOf(models, { ref: `${ACME}item`, arguments: {} })), { name: "a", price: "0" });
  assert.deepEqual(edgesOfDefinition("item"), {
    'required ["name"]': [{ name: "a", price: "0" }, { price: "0" }],
    'min-length ["name"]': [
      { name: "a", price: "0" },
      { name: "", price: "0" },
    ],
    'max-length ["name"]': [
      { name: "aaa", price: "0" },
      { name: "aaaa", price: "0" },
    ],
    'maximum ["price"]': [
      { name: "a", price: "10" },
      { name: "a", price: "10.01" },
    ],
    'scale ["price"]': [
      { name: "a", price: "0.01" },
      { name: "a", price: "0.001" },
    ],
  });
});

test("a definition that narrows another keeps the rules of both", () => {
  assert.deepEqual(edgesOfDefinition("count-of"), { "scale []": ["1", "0.1"], "minimum []": ["0", "-1"], "maximum []": ["9", "10"] });
});

test("a union by a tag gives the edges of each variant, with its tag", () => {
  const edges = edgesOfDefinition("shape");
  assert.deepEqual(plain(sampleOf(models, { ref: `${ACME}shape`, arguments: {} })), { kind: "item", name: "a", price: "0" });
  assert.deepEqual(edges['maximum ["count"]'], [
    { kind: "sized", count: "9" },
    { kind: "sized", count: "10" },
  ]);
  assert.deepEqual(edges['required ["name"]'], [{ kind: "item", name: "a", price: "0" }, { kind: "item", price: "0" }]);
});

test("a union by the JSON type gives the edges of each variant", () => {
  assert.deepEqual(Object.keys(edgesOfDefinition("either")).sort(), ["max-length []", "min-length []", "minimum []", "scale []"]);
});

interface Subject {
  model: DomainModel;
  name: string;
  schema: Parameters<typeof Runtime.parse>[0];
  rt: typeof Runtime;
}

const subjects = async (): Promise<Subject[]> => {
  const found: Subject[] = [];
  const shipped = new Set(["urn:urn-forge:contract-checking", "urn:urn-forge:scenario-checking"]);
  for (const model of models.values()) {
    const folder = shipped.has(model.contract.urn) ? SHIPPED : out;
    const rt = (await import(pathToFileURL(join(folder, "runtime.ts")).href)) as typeof Runtime;
    const module = (await import(pathToFileURL(join(folder, `${model.contract.domain}.gen.ts`)).href)) as Record<string, unknown>;
    for (const [name, definition] of Object.entries(model.definitions)) {
      if (Object.keys(definition.typeParameters).length > 0) continue;
      found.push({ model, name, schema: module[`${pascal(name)}Schema`] as Subject["schema"], rt });
    }
  }
  return found;
};

test("the built schema of each definition of the core, the tools, the examples and the fixture agrees with each edge", async () => {
  const seen = new Set<string>();
  let checked = 0;
  for (const { model, name, schema, rt } of await subjects()) {
    const type = { ref: `${model.contract.urn}:definition:${name}`, arguments: {} };
    const as = (value: Parameters<typeof plainOf>[0]): unknown => plainOf(value, (decimal) => rt.Decimal.of(decimal));
    const sample = sampleOf(models, type);
    if (sample !== undefined) assert.equal(rt.parse(schema, as(sample)).ok, true, `${type.ref} refuses its sample ${JSON.stringify(plain(sample))}`);
    for (const edge of edgesOf(models, type)) {
      const where = `${type.ref} ${edge.rule} ${JSON.stringify(edge.path)}`;
      const accepted = rt.parse(schema, as(edge.accepted));
      assert.equal(accepted.ok, true, `${where} refuses ${JSON.stringify(plain(edge.accepted))}: ${JSON.stringify(accepted.ok ? [] : accepted.issues)}`);
      if (edge.refused === undefined) continue;
      const refused = rt.parse(schema, as(edge.refused));
      const issues = refused.ok ? [] : refused.issues.map((issue) => `${issue.rule} ${JSON.stringify(issue.path)}`);
      assert.ok(issues.includes(`${edge.rule} ${JSON.stringify(edge.path)}`), `${where} does not refuse ${JSON.stringify(plain(edge.refused))} there: ${JSON.stringify(issues)}`);
      seen.add(edge.rule.replace(CORE, ""));
      checked += 1;
    }
  }
  assert.deepEqual([...seen].filter((rule) => STANDARD.includes(rule)).sort(), [...STANDARD].sort());
  assert.ok(checked > 100, `only ${String(checked)} edges were checked`);
});
