import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { buildContractSet } from "../shell/build.ts";
import { partName, pascal } from "../emit/typescript/names.ts";
import type * as Runtime from "../contracts/runtime.ts";
import type { DomainModel, ValueModel } from "../model/model.ts";
import { buildModels, coreModel } from "../model/normalize.ts";
import { checkingModel, commandModel, scenarioModel } from "../shell/own-contracts.ts";
import { type Checker, type Edge, edgesOf, inputsOf, plainOf, propertyInputsOf, sampleOf, seeded } from "./value-generator.ts";

const EDGES = fileURLToPath(new URL("../../fixtures/edges/edges.contract.yaml", import.meta.url));
const EXAMPLES = fileURLToPath(new URL("../../../../examples/", import.meta.url));
const TOOLS = fileURLToPath(new URL("../../../../tools/", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const SHIPPED = fileURLToPath(new URL("../contracts/", import.meta.url));
const CORE = "urn:urn-smith:core:rule:";
const ACME = "urn:acme:edges:definition:";
const STANDARD = [
  "one-of-choices",
  "at-least-bound",
  "more-than-bound",
  "at-most-bound",
  "less-than-bound",
  "at-most-fraction-digits",
  "multiple-of-factor",
  "at-least-characters",
  "at-most-characters",
  "at-least-items",
  "at-most-items",
  "distinct-items",
  "at-least-entries",
  "at-most-entries",
  "required-properties",
  "matches-pattern",
  "standard-format",
];

const files = [
  { name: "edges.contract.yaml", text: readFileSync(EDGES, "utf8") },
  ...readdirSync(EXAMPLES)
    .filter((file) => file.endsWith(".contract.yaml"))
    .map((file) => ({ name: file, text: readFileSync(join(EXAMPLES, file), "utf8") })),
  ...readdirSync(TOOLS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) =>
      readdirSync(join(TOOLS, entry.name))
        .filter((file) => file.endsWith(".contract.yaml"))
        .map((file) => ({ name: file, text: readFileSync(join(TOOLS, entry.name, file), "utf8") })),
    ),
];
const built = buildModels(files).models ?? {};
const models = new Map([coreModel(), checkingModel(), scenarioModel(), commandModel(), ...Object.values(built)].map((model) => [model.contract.urn, model]));

mkdirSync(GENERATED, { recursive: true });
const out = mkdtempSync(join(GENERATED, "edges-"));
after(() => {
  rmSync(out, { recursive: true, force: true });
});
for (const tool of readdirSync(TOOLS, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  for (const file of readdirSync(join(TOOLS, tool.name)).filter((name) => name.endsWith(".implementation.ts") && name !== "core.implementation.ts")) cpSync(join(TOOLS, tool.name, file), join(out, file));
}
for (const file of readdirSync(EXAMPLES).filter((name) => name.endsWith(".implementation.ts"))) cpSync(join(EXAMPLES, file), join(out, file));
cpSync(EDGES.replace(".contract.yaml", ".implementation.ts"), join(out, "edges.implementation.ts"));
assert.equal(buildContractSet(files, out).failed, false);

const SHIPPED_URNS = new Set(["urn:urn-smith:contract-checking", "urn:urn-smith:scenario-checking", "urn:urn-smith:command-line"]);

interface LoadedModule {
  rt: typeof Runtime;
  module: Record<string, unknown>;
}

const loaded = new Map<string, LoadedModule>();
for (const model of models.values()) {
  const folder = SHIPPED_URNS.has(model.contract.urn) ? SHIPPED : out;
  const rt = (await import(pathToFileURL(join(folder, "runtime.ts")).href)) as typeof Runtime;
  const module = (await import(pathToFileURL(join(folder, `${model.contract.domain}.generated.ts`)).href)) as Record<string, unknown>;
  loaded.set(model.contract.urn, { rt, module });
}

const schemaOf = (urn: string): { rt: typeof Runtime; schema: Parameters<typeof Runtime.parse>[0] } | undefined => {
  const part = partName(urn);
  const found = loaded.get(part.contract);
  const schema = found?.module[`${pascal(part.name)}Schema`];
  return found === undefined || typeof schema !== "object" || schema === null ? undefined : { rt: found.rt, schema: schema as Parameters<typeof Runtime.parse>[0] };
};

const checker: Checker = (type, value) => {
  if (!("ref" in type) || Object.keys(type.arguments).length > 0) return undefined;
  const found = schemaOf(type.ref);
  if (found === undefined) return undefined;
  const parsed = found.rt.parse(found.schema, plainOf(value, (decimal) => found.rt.Decimal.of(decimal)));
  return parsed.ok ? [] : parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

const text = (value: string): string => value;
const plain = (value: Parameters<typeof plainOf>[0] | undefined): unknown => (value === undefined ? undefined : plainOf(value, text));
const shown = (edges: Edge[]): Record<string, [unknown, unknown]> =>
  Object.fromEntries(edges.map((edge) => [`${edge.rule.replace(CORE, "")} ${JSON.stringify(edge.path)}`, [plain(edge.accepted), plain(edge.refused)]]));
const edgesOfDefinition = (name: string): Record<string, [unknown, unknown]> => shown(edgesOf(models, { ref: `${ACME}${name}`, arguments: {} }, checker));

test("a decimal gives its edge at each bound, on the step of its scale", () => {
  assert.deepEqual(edgesOfDefinition("whole"), { "at-least-bound []": ["0", "-1"], "at-most-fraction-digits []": ["1", "0.1"] });
  assert.deepEqual(edgesOfDefinition("cents"), { "at-most-bound []": ["10", "10.01"], "at-most-fraction-digits []": ["0.01", "0.001"] });
});

test("a decimal with no scale steps by the last digit of its bound", () => {
  assert.deepEqual(edgesOfDefinition("above-half"), { "more-than-bound []": ["0.6", "0.5"] });
  assert.deepEqual(edgesOfDefinition("below-one"), { "less-than-bound []": ["0", "1"] });
});

test("a multiple-of-factor steps by its factor, so the edge of a bound is a multiple", () => {
  assert.deepEqual(edgesOfDefinition("fives"), { "multiple-of-factor []": ["5", "6"], "at-least-bound []": ["5", "0"] });
});

test("a one-of-choices gives its first choice, and a value next to it that is not a choice", () => {
  assert.deepEqual(edgesOfDefinition("size"), { "one-of-choices []": ["38", "39"] });
  assert.deepEqual(edgesOfDefinition("color"), { "one-of-choices []": ["red", "a"] });
  assert.deepEqual(edgesOfDefinition("on"), { "one-of-choices []": [true, false] });
});

test("a text gives its edge at each length", () => {
  assert.deepEqual(edgesOfDefinition("name"), { "at-least-characters []": ["a", ""], "at-most-characters []": ["aaa", "aaaa"] });
});

test("a list gives its edge at each size, a repeated item, and the edges of its first item", () => {
  assert.deepEqual(edgesOfDefinition("names"), {
    "at-least-items []": [["a"], []],
    "at-most-items []": [
      ["a", "b"],
      ["a", "b", "c"],
    ],
    "distinct-items [1]": [
      ["a", "b"],
      ["a", "a"],
    ],
    "at-least-characters [0]": [["a"], [""]],
    "at-most-characters [0]": [["aaa"], ["aaaa"]],
  });
});

test("a map gives its edge at each size, and the edges of its first key and its first value", () => {
  assert.deepEqual(edgesOfDefinition("prices"), {
    "at-least-entries []": [{ a: "0" }, {}],
    "at-most-entries []": [
      { a: "0", b: "0" },
      { a: "0", b: "0", c: "0" },
    ],
    'at-least-characters [""]': [{ a: "0" }, { "": "0" }],
    'at-most-characters ["aaaa"]': [{ aaa: "0" }, { aaaa: "0" }],
    'at-most-bound ["a"]': [{ a: "10" }, { a: "10.01" }],
    'at-most-fraction-digits ["a"]': [{ a: "0.01" }, { a: "0.001" }],
  });
});

test("an object gives a value with each property, one without each required property, and the edges of each property", () => {
  assert.deepEqual(plain(sampleOf(models, { ref: `${ACME}item`, arguments: {} })), { name: "a", price: "0" });
  assert.deepEqual(edgesOfDefinition("item"), {
    'required-properties ["name"]': [{ name: "a", price: "0" }, { price: "0" }],
    'at-least-characters ["name"]': [
      { name: "a", price: "0" },
      { name: "", price: "0" },
    ],
    'at-most-characters ["name"]': [
      { name: "aaa", price: "0" },
      { name: "aaaa", price: "0" },
    ],
    'at-most-bound ["price"]': [
      { name: "a", price: "10" },
      { name: "a", price: "10.01" },
    ],
    'at-most-fraction-digits ["price"]': [
      { name: "a", price: "0.01" },
      { name: "a", price: "0.001" },
    ],
  });
});

test("a definition that narrows another keeps the rules of both", () => {
  assert.deepEqual(edgesOfDefinition("count-of"), { "at-most-fraction-digits []": ["1", "0.1"], "at-least-bound []": ["0", "-1"], "at-most-bound []": ["9", "10"] });
});

test("a union by a tag gives the edges of each variant, with its tag", () => {
  const edges = edgesOfDefinition("shape");
  assert.deepEqual(plain(sampleOf(models, { ref: `${ACME}shape`, arguments: {} })), { kind: "item", name: "a", price: "0" });
  assert.deepEqual(edges['at-most-bound ["count"]'], [
    { kind: "sized", count: "9" },
    { kind: "sized", count: "10" },
  ]);
  assert.deepEqual(edges['required-properties ["name"]'], [{ kind: "item", name: "a", price: "0" }, { kind: "item", price: "0" }]);
});

test("a format gives a value of the format, and the same value with one part broken", () => {
  assert.deepEqual(edgesOfDefinition("day"), { "standard-format []": ["2000-01-01", "2000-02-30"] });
  assert.deepEqual(edgesOfDefinition("moment"), { "standard-format []": ["2000-01-01T00:00:00Z", "2000-02-30T00:00:00Z"] });
  assert.deepEqual(edgesOfDefinition("clock"), { "standard-format []": ["00:00:00Z", "24:00:00Z"] });
  assert.deepEqual(edgesOfDefinition("id"), { "standard-format []": ["00000000-0000-0000-0000-000000000000", "00000000-0000-0000-0000-00000000000g"] });
  assert.deepEqual(edgesOfDefinition("mail"), { "standard-format []": ["a@example.com", "a.example.com"] });
  assert.deepEqual(edgesOfDefinition("link"), { "standard-format []": ["https://example.com", "https//example.com"] });
});

test("a pattern gives its shortest match, and the same match with its last character broken", () => {
  assert.deepEqual(edgesOfDefinition("slug"), { "matches-pattern []": ["a", "!"] });
  assert.deepEqual(edgesOfDefinition("zip"), { "matches-pattern []": ["00000", "0000!"] });
});

const generated = (name: string, body: string): Map<string, DomainModel> => {
  const contract = `contract:\n  namespace: acme\n  domain: ${name}\n  version: 1.0.0\n  description: A contract of the test\n  intent: Gives the test a large value\nuses:\n  urn:urn-smith:core: 0.1.0\ndefinitions:\n  value:\n    description: A large value\n    intent: Gives the test a large value\n    type-parameters: none\n${body}rules: none\noperations: none\n`;
  const own = buildModels([{ name: `${name}.contract.yaml`, text: contract }]);
  assert.ok(own.models !== undefined, JSON.stringify(own.problems));
  return new Map([coreModel(), ...Object.values(own.models)].map((model) => [model.contract.urn, model]));
};
const patterned = (pattern: string, count: number): Record<string, [unknown, unknown]> =>
  shown(edgesOf(generated("long", `    type: string\n    rules:\n      - ${CORE}matches-pattern:\n          pattern: "${pattern}"\n      - ${CORE}at-most-characters:\n          count: ${String(count)}\n`), { ref: "urn:acme:long:definition:value", arguments: {} }));

test("a long cap on a text with a pattern gives its edges at once, from a character that the pattern accepts", () => {
  const started = performance.now();
  assert.deepEqual(patterned("[A-Za-z]*", 20000)["at-most-characters []"], ["a".repeat(20000), "a".repeat(20001)]);
  assert.deepEqual(patterned("[0-9]*", 20000)["at-most-characters []"], ["0".repeat(20000), "0".repeat(20001)]);
  assert.ok(performance.now() - started < 10_000);
});

test("a short cap on a text with a pattern keeps the edges that the search finds", () => {
  assert.deepEqual(patterned("[A-Za-z]*", 3)["at-most-characters []"], ["aaa", "aaaa"]);
  assert.deepEqual(patterned("[0-9]*", 3)["at-most-characters []"], ["000", "0000"]);
});

const sizedBy = (rules: string): [number, number | undefined] => {
  const byUrn = generated("sizes", `    type:\n      ${"urn:urn-smith:core:definition:list-of"}:\n        t: boolean\n    rules:\n${rules}`);
  const edge = edgesOf(byUrn, { ref: "urn:acme:sizes:definition:value", arguments: {} }).find(({ rule }) => rule === `${CORE}at-most-items`);
  const size = (value: ValueModel | undefined): number | undefined => (value !== undefined && "list" in value ? value.list.length : undefined);
  return [size(edge?.accepted) ?? 0, size(edge?.refused)];
};
const itemRule = (name: string, count: number): string => `      - ${CORE}${name}:\n          count: ${String(count)}\n`;

test("a list is tried at its limit, but with 1000 items when its limit is higher and no rule asks for more", () => {
  assert.deepEqual(sizedBy(itemRule("at-most-items", 1000)), [1000, 1001]);
  assert.deepEqual(sizedBy(itemRule("at-most-items", 100_000)), [1000, undefined]);
  assert.deepEqual(sizedBy(itemRule("at-least-items", 1200) + itemRule("at-most-items", 100_000)), [1200, undefined]);
});

test("a text with two patterns has values that match both, although the first pattern alone finds none", () => {
  const byUrn = generated("days", `    type: string\n    rules:\n      - ${CORE}standard-format:\n          format: date\n      - ${CORE}matches-pattern:\n          pattern: "[0-9]{4}-[0-9]{2}-[0-9]{2}"\n      - ${CORE}matches-pattern:\n          pattern: "2027-0[1-3]-15"\n`);
  const { inputs } = propertyInputsOf(byUrn, { ref: "urn:acme:days:definition:value", arguments: {} }, () => [], seeded("days"), 20);
  assert.deepEqual(inputs.map(plain).toSorted(), ["2027-01-15", "2027-02-15", "2027-03-15"]);
});

test("the inputs of an object with many properties do not take the square of their number", () => {
  const time = (count: number): number => {
    const names = Array.from({ length: count }, (_, index) => `p${String(index)}`);
    const wide = generated("wide", `    type: object\n    properties:\n${names.map((name) => `      ${name}: decimal\n`).join("")}    rules:\n      - ${CORE}required-properties:\n          properties:\n${names.map((name) => `            - ${name}\n`).join("")}`);
    const started = performance.now();
    const inputs = inputsOf(wide, { ref: "urn:acme:wide:definition:value", arguments: {} });
    assert.equal(new Set(inputs.map((input) => JSON.stringify(input))).size, inputs.length);
    return performance.now() - started;
  };
  assert.ok(time(150) < 5000);
});

test("a rule of a contract gives the values that the checker accepts and refuses, found by search", () => {
  const edges = edgesOfDefinition("range");
  assert.deepEqual(edges["urn:acme:edges:rule:ordered []"], [
    { low: "0", high: "0" },
    { low: "1", high: "0" },
  ]);
  assert.deepEqual(edges['at-most-fraction-digits ["low"]'], [
    { low: "1", high: "1" },
    { low: "0.1", high: "1" },
  ]);
});

test("a decimal with a rule of its contract gives the edge of that rule, and of its other rules", () => {
  assert.deepEqual(edgesOfDefinition("digit"), {
    "at-least-bound []": ["0", "-1"],
    "at-most-fraction-digits []": ["1", "0.1"],
    "urn:acme:edges:rule:one-digit []": ["0", "10"],
  });
});

test("a rule whose check fails while it runs on 0 gives 0 as a refused value", () => {
  assert.deepEqual(edgesOfDefinition("parts-of-twelve"), {
    "at-most-fraction-digits []": ["1", "0.1"],
    "urn:acme:edges:rule:divides-twelve []": ["1", "0"],
  });
});

test("a rule of a contract gives no values without a checker", () => {
  const range = { ref: `${ACME}range`, arguments: {} };
  assert.equal(sampleOf(models, range), undefined);
  assert.deepEqual(edgesOf(models, range), []);
});

test("an object whose rule ties a choice to its optional properties gives a value of each choice", () => {
  const PARCELS = "urn:acme:parcels";
  const about = { description: "A part of the parcels", intent: "Gives the test a part" };
  const contract = {
    contract: { namespace: "acme", domain: "parcels", version: "1.0.0", ...about },
    uses: { "urn:urn-smith:core": "0.1.0" },
    definitions: {
      status: { ...about, type: "string", "type-parameters": "none", rules: [{ "urn:urn-smith:core:rule:one-of-choices": { choices: ["waiting", "sent", "received"] } }] },
      parcel: {
        ...about,
        type: "object",
        "type-parameters": "none",
        properties: { status: `${PARCELS}:definition:status`, "sent-by": "string", "received-by": "string" },
        rules: [{ "urn:urn-smith:core:rule:required-properties": { properties: ["status"] } }, { [`${PARCELS}:rule:told-people`]: "none" }],
      },
      "parcel-value": { ...about, type: "object", "type-parameters": "none", properties: { value: `${PARCELS}:definition:parcel` }, rules: [{ "urn:urn-smith:core:rule:required-properties": { properties: ["value"] } }] },
    },
    rules: { "told-people": { ...about, "applies-to": ["object"], check: `${PARCELS}:operation:told-people-check`, "failure-message": "Must hold", fix: "Change the parcel", severity: "error" } },
    operations: { "told-people-check": { ...about, "type-parameters": "none", input: `${PARCELS}:definition:parcel-value`, outputs: [{ result: { value: "boolean", rules: "none", when: "always" } }], rules: "none" } },
  };
  const parcels = new Map([coreModel(), ...Object.values(buildModels([{ name: "parcels.contract.yaml", text: stringify(contract) }]).models ?? {})].map((model) => [model.contract.urn, model]));
  const people: Record<string, string[]> = { waiting: [], sent: ["sent-by"], received: ["received-by", "sent-by"] };
  const toldPeople: Checker = (_type, value) => {
    const { status, ...told } = plainOf(value, text) as Record<string, string>;
    return Object.keys(told).sort().join() === people[status ?? ""]?.join() ? [] : [{ rule: `${PARCELS}:rule:told-people`, path: [] }];
  };
  const given = inputsOf(parcels, { ref: `${PARCELS}:definition:parcel`, arguments: {} }, toldPeople).map((value) => plain(value) as Record<string, string>);
  assert.deepEqual(given.slice(0, 3).map(({ status }) => status).sort(), ["received", "sent", "waiting"]);
});

interface Subject {
  model: DomainModel;
  name: string;
  schema: Parameters<typeof Runtime.parse>[0];
  rt: typeof Runtime;
}

const subjects = (): Subject[] => {
  const found: Subject[] = [];
  for (const model of models.values()) {
    const { rt, module } = loaded.get(model.contract.urn) as LoadedModule;
    for (const [name, definition] of Object.entries(model.definitions)) {
      if (Object.keys(definition.typeParameters).length > 0) continue;
      found.push({ model, name, schema: module[`${pascal(name)}Schema`] as Subject["schema"], rt });
    }
  }
  return found;
};

test("the built schema of each definition of the core, the tools, the examples and the fixture agrees with each edge", () => {
  const seen = new Set<string>();
  const own = new Set<string>();
  let checked = 0;
  for (const { model, name, schema, rt } of subjects()) {
    const type = { ref: `${model.contract.urn}:definition:${name}`, arguments: {} };
    const as = (value: Parameters<typeof plainOf>[0]): unknown => plainOf(value, (decimal) => rt.Decimal.of(decimal));
    const sample = sampleOf(models, type, checker);
    if (sample !== undefined) assert.equal(rt.parse(schema, as(sample)).ok, true, `${type.ref} refuses its sample ${JSON.stringify(plain(sample))}`);
    for (const edge of edgesOf(models, type, checker)) {
      const where = `${type.ref} ${edge.rule} ${JSON.stringify(edge.path)}`;
      const accepted = rt.parse(schema, as(edge.accepted));
      assert.equal(accepted.ok, true, `${where} refuses ${JSON.stringify(plain(edge.accepted))}: ${JSON.stringify(accepted.ok ? [] : accepted.issues)}`);
      if (edge.refused === undefined) continue;
      const refused = rt.parse(schema, as(edge.refused));
      const issues = refused.ok ? [] : refused.issues.map((issue) => `${issue.rule} ${JSON.stringify(issue.path)}`);
      assert.ok(issues.includes(`${edge.rule} ${JSON.stringify(edge.path)}`), `${where} does not refuse ${JSON.stringify(plain(edge.refused))} there: ${JSON.stringify(issues)}`);
      seen.add(edge.rule.replace(CORE, ""));
      if (!edge.rule.startsWith(CORE)) own.add(edge.rule);
      checked += 1;
    }
  }
  assert.deepEqual([...seen].filter((rule) => STANDARD.includes(rule)).sort(), [...STANDARD].sort());
  assert.deepEqual([...own].sort(), [
    "urn:acme:account-management:rule:active-under-limit",
    "urn:acme:account-management:rule:active-verified",
    "urn:acme:edges:rule:divides-twelve",
    "urn:acme:edges:rule:one-digit",
    "urn:acme:edges:rule:ordered",
    "urn:acme:invoice-management:rule:billed-past-draft",
    "urn:acme:invoice-management:rule:subtotal-of-lines",
    "urn:acme:invoice-management:rule:taxed-past-draft",
    "urn:acme:shipment-management:rule:weighed-past-manifest",
    "urn:urn-smith-tools:github-retry:rule:within-limit",
    "urn:urn-smith:contract-checking:rule:guards-in-order",
    "urn:urn-smith:contract-checking:rule:one-entry",
    "urn:urn-smith:contract-checking:rule:structure-of-a-map",
    "urn:urn-smith:contract-checking:rule:structure-of-a-union",
    "urn:urn-smith:contract-checking:rule:structure-of-an-array",
    "urn:urn-smith:contract-checking:rule:structure-of-an-object",
    "urn:urn-smith:scenario-checking:rule:scenario-shape",
  ]);
  assert.ok(checked > 100, `only ${String(checked)} edges were checked`);
});
