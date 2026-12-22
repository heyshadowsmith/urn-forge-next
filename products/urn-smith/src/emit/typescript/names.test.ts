import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { GenericSchema } from "valibot";
import { stringify } from "yaml";
import { checkContractFiles, type ContractFile } from "../../contract/check-set.ts";
import { namedParts as partsOfContract } from "../../contract/generated-names.ts";
import { readYaml } from "../../contract/read.ts";
import { GENERATED, typeErrors } from "../../gate.ts";
import { buildModels, checkingModel, coreModel, scenarioModel } from "../../model/normalize.ts";
import { buildContractSet } from "./build.ts";
import { emitContract, namedParts } from "./emit.ts";
import { generatedNames } from "./names.ts";

const CORE = "urn:urn-smith:core";
const RULE = "urn:urn-smith:contract-checking:rule:free-generated-name";
const FOLDERS = ["../../../fixtures/test-contract-set/", "../../../../../examples/"].map((folder) => fileURLToPath(new URL(folder, import.meta.url)));

const own = (section: string, name: string): string => `urn:acme:lab:${section}:${name}`;
const about = { description: "A part of the test", intent: "Gives the test a part" };
const object = (properties: Record<string, unknown>, parameters: unknown = "none", rules: unknown[] = []): unknown => ({
  ...about,
  type: "object",
  "type-parameters": parameters,
  properties,
  rules: [{ [`${CORE}:rule:required-properties`]: { properties: Object.keys(properties) } }, ...rules],
});
const operation = (input: string, outputs: unknown, body: unknown): unknown => ({ ...about, "type-parameters": "none", input, outputs, rules: "none", body });
const result = (value: unknown): unknown => [{ result: { value, rules: "none", when: "always" } }];
const path = (text: string): unknown => ({ path: text });

const LINE = own("definition", "line");
const EVEN = {
  ...about,
  "applies-to": ["object"],
  check: own("operation", "even-check"),
  "failure-message": "Must be even",
  fix: "Make it even",
  severity: "error",
};
const DEFINITIONS = {
  line: object({ n: "decimal" }),
  box: object({ item: "t" }, { t: "any" }),
  ruled: object({ n: "decimal" }, "none", [{ [own("rule", "even")]: "none" }]),
  "check-input": object({ value: own("definition", "ruled") }),
};
const OPERATIONS = {
  "even-check": operation(own("definition", "check-input"), result("boolean"), { boolean: true }),
  tally: operation(LINE, [{ empty: { value: "none", rules: "none", when: own("operation", "is-empty") } }, { full: { value: "decimal", rules: "none", when: "otherwise" } }], "none"),
  "is-empty": operation(LINE, result("boolean"), { [`${CORE}:operation:equals`]: { left: path("input.n"), right: { decimal: 0 } } }),
  double: operation(LINE, result("decimal"), { [`${CORE}:operation:add`]: { left: path("input.n"), right: path("input.n") } }),
};

const lab = (definitions: Record<string, unknown> = {}, operations: Record<string, unknown> = {}, rules: Record<string, unknown> = {}): ContractFile => ({
  name: "lab.contract.yaml",
  text: stringify(
    {
      contract: { namespace: "acme", domain: "lab", version: "1.0.0", ...about },
      uses: { [CORE]: "0.1.0" },
      definitions: { ...DEFINITIONS, ...definitions },
      rules: { even: EVEN, ...rules },
      operations: { ...OPERATIONS, ...operations },
    },
    { aliasDuplicateObjects: false },
  ),
});

const problems = (file: ContractFile): string[] => (checkContractFiles([file])[file.name] ?? []).map(({ path: at, rule, message }) => `${at} ${rule}: ${message}`);
const number = operation(LINE, result("decimal"), path("input.n"));

const CLASHES: [string, ContractFile, string, string][] = [
  ["the unbranded type of an object", lab({ "line-fields": object({ x: "decimal" }) }), "/definitions/line-fields", "LineFields, which the definition line"],
  ["the result type of an operation", lab({ "tally-result": object({ x: "decimal" }) }), "/definitions/tally-result", "TallyResult, which the operation tally"],
  ["the implementation interface of the domain", lab({ "lab-implementation": object({ x: "decimal" }) }), "/definitions/lab-implementation", "LabImplementation, which the domain lab"],
  ["the output name function of an operation", lab({}, { "tally-output-name": number }), "/operations/tally-output-name", "tallyOutputName, which the operation tally"],
  ["the schema factory of a generic definition", lab({}, { "box-schema": number }), "/operations/box-schema", "boxSchema, which the definition box"],
  ["the metadata of a rule", lab({}, { "even-rule": number }), "/operations/even-rule", "evenRule, which the rule even"],
];

for (const [taken, file, at, name] of CLASHES) {
  test(`check refuses a part whose generated name is ${taken}, at the part to rename`, () => {
    assert.deepEqual(problems(file), [`${at} ${RULE}: Must not give the generated name ${name} also gives`]);
  });
}

const WORD = "is a word of JavaScript or TypeScript";
const USED = "generated files already use";
const taken = (at: string, name: string, why: string): string => `${at} ${RULE}: Must not give the generated name ${name}, which ${why}`;
const bound = (name: string): unknown => operation(LINE, result("decimal"), { let: { name, value: path("input.n"), in: path(name) } });
const each = (name: string): unknown =>
  operation(own("definition", "many"), result({ [`${CORE}:definition:list-of`]: { t: "decimal" } }), { [`${CORE}:operation:transform`]: { list: path("input.items"), gives: { each: { item: name }, gives: path(name) } } });
const LISTS = { many: object({ items: { [`${CORE}:definition:list-of`]: { t: "decimal" } } }) };

for (const [name, why] of [["delete", WORD], ["eval", WORD], ["arguments", WORD], ["keyof", WORD], ["v", USED], ["rt", USED], ["core", USED], ["implementation", USED], ["input", USED]] as const) {
  test(`check refuses the name ${name} for an operation, a let, an each and a type parameter`, () => {
    assert.deepEqual(problems(lab({}, { [name]: number })), [taken(`/operations/${name}`, name, why)]);
    assert.deepEqual(problems(lab({ crate: object({ item: name }, { [name]: "any" }) })), [taken(`/definitions/crate/type-parameters/${name}`, name, why)]);
    if (name === "input") return;
    assert.deepEqual(problems(lab({}, { bound: bound(name) })), [taken("/operations/bound/body/let/name", name, why)]);
    assert.deepEqual(problems(lab(LISTS, { each: each(name) })), [taken(`/operations/each/body/${CORE}:operation:transform/gives/each/item`, name, why)]);
  });
}

const domain = (name: string): ContractFile => {
  const text = stringify({ contract: { namespace: "acme", domain: name, version: "1.0.0", ...about }, uses: "none", definitions: { amount: { ...about, type: "decimal", "type-parameters": "none", rules: "none" } }, rules: "none", operations: "none" });
  return { name: `${name}.contract.yaml`, text };
};

test("check refuses each of those names for a domain, and the domain core once", () => {
  for (const name of ["class", "infer", "eval"]) assert.deepEqual(problems(domain(name)), [taken("/contract/domain", name, WORD)]);
  for (const name of ["v", "rt", "implementation", "input"]) assert.deepEqual(problems(domain(name)), [taken("/contract/domain", name, USED)]);
  assert.deepEqual(problems(domain("core")).filter((line) => line.includes(RULE)), []);
});

test("check takes a definition with one of those names, because its generated names are other words", () => {
  assert.deepEqual(problems(lab({ delete: object({ x: "decimal" }), input: object({ x: "decimal" }) })), []);
});

test("check refuses a part whose generated name is the domain of a contract that the file uses", () => {
  const using = (extra: Record<string, unknown>): ContractFile => {
    const file = lab({ priced: object({ amount: "urn:acme:money:definition:amount" }) }, extra);
    return { ...file, text: file.text.replace("uses:\n", "uses:\n  urn:acme:money: 1.0.0\n") };
  };
  const found = (file: ContractFile): string[] => (checkContractFiles([domain("money"), file])[file.name] ?? []).map(({ path: at, rule, message }) => `${at} ${rule}: ${message}`);
  assert.deepEqual(found(using({ money: number })), [taken("/operations/money", "money", "the domain of urn:acme:money also gives")]);
  assert.deepEqual(found(using({ cash: number })), []);
});

test("check refuses an operation named then, and takes one named next-step", () => {
  assert.deepEqual(problems(lab({}, { then: number })), [`/operations/then ${RULE}: Must not give the generated name then, because JavaScript reads a file with a function of that name as a promise`]);
  assert.deepEqual(problems(lab({}, { "next-step": number })), []);
});

test("check takes a type and a value with one name, because TypeScript keeps them apart", () => {
  assert.deepEqual(problems(lab({ "line-schema": object({ x: "decimal" }) })), []);
});

test("the list of generated names holds each export of a generated file and no other name, from the contract and from its model", () => {
  const files = [
    [lab()],
    ...FOLDERS.map((folder) =>
      readdirSync(folder)
        .filter((name) => name.endsWith(".contract.yaml"))
        .map((name) => ({ name, text: readFileSync(join(folder, name), "utf8") })),
    ),
  ];
  const sets = files.map((set) => Object.values(buildModels(set).models ?? {}));
  for (const [index, set] of files.entries()) {
    assert.equal(sets[index]?.length, set.length);
    for (const file of set) {
      const model = sets[index]?.find(({ contract }) => file.name === `${contract.domain}.contract.yaml`);
      assert.ok(model !== undefined, file.name);
      assert.deepEqual(partsOfContract(readYaml(file.text).value as Record<string, unknown>), namedParts(model), file.name);
    }
  }
  const core = coreModel();
  for (const model of [...sets.flat(), core, checkingModel(), scenarioModel()]) {
    const set = [...(sets.find((each) => each.includes(model)) ?? [model]), ...(model === core ? [] : [core])];
    const written = [...emitContract(model, set).matchAll(/^export (type|interface|const|function) (\w+)/gmu)].map(([, kind = "", name = ""]) => `${kind === "type" || kind === "interface" ? "type" : "value"} ${name}`);
    assert.deepEqual(generatedNames(namedParts(model)).map(({ space, text }) => `${space} ${text}`).sort(), written.sort(), model.contract.urn);
  }
});

test("check refuses a type parameter whose generated type is a type of its file, at the type parameter", () => {
  const generic = (name: string, extra: Record<string, unknown> = {}): ContractFile => lab({ crate: object({ item: name, ...extra }, { [name]: "any" }) });
  assert.deepEqual(problems(generic("line", { other: LINE })), [taken("/definitions/crate/type-parameters/line", "Line", "the definition line also gives")]);
  assert.deepEqual(problems(generic("crate")), [taken("/definitions/crate/type-parameters/crate", "Crate", "the definition crate also gives")]);
  assert.deepEqual(problems(generic("line-fields")), [taken("/definitions/crate/type-parameters/line-fields", "LineFields", "the definition line also gives")]);
  assert.deepEqual(problems(generic("tally-result")), [taken("/definitions/crate/type-parameters/tally-result", "TallyResult", "the operation tally also gives")]);
  assert.deepEqual(problems(generic("part")), []);
});

test("a definition or a type parameter named record leaves the type of a map parameter as it is", () => {
  const holder = object({ entries: "entries" }, { entries: ["map"] });
  const files = [lab({ record: object({ x: "decimal" }), holder }), lab({ holder: object({ entries: "entries", other: "record" }, { entries: ["map"], record: "any" }) })];
  for (const file of files) {
    assert.deepEqual(problems(file), []);
    mkdirSync(GENERATED, { recursive: true });
    const out = mkdtempSync(join(GENERATED, "names-"));
    try {
      buildContractSet([file], out);
      rmSync(join(out, "lab.implementation.ts"), { force: true });
      assert.deepEqual(typeErrors(out).filter((line) => !line.includes("lab.implementation.ts")), []);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }
});

test("a type parameter that equals a schema factory of its file does not hide it", async () => {
  const crate = object({ item: "box-schema", other: { [own("definition", "box")]: { t: "decimal" } } }, { "box-schema": "any" });
  const file = lab({ crate, crates: object({ crate: { [own("definition", "crate")]: { "box-schema": "decimal" } } }) });
  assert.deepEqual(problems(file), []);
  mkdirSync(GENERATED, { recursive: true });
  const out = mkdtempSync(join(GENERATED, "names-"));
  try {
    assert.equal(buildContractSet([file], out).failed, false);
    const { CratesSchema } = (await import(pathToFileURL(join(out, "lab.generated.ts")).href)) as { CratesSchema: GenericSchema };
    const { parse } = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof import("../../contracts/runtime.ts");
    assert.equal(parse(CratesSchema, { crate: { item: 3, other: { item: 4 } } }).ok, true);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("a let or each name that equals a function, a schema factory or a rule of its file hides none of them", async () => {
  const double = (n: unknown): unknown => ({ [own("operation", "double")]: { n } });
  const box = "box-schema";
  const file = lab(
    { "output-input": object({ input: LINE, output: "decimal" }) },
    {
      quad: operation(LINE, result("decimal"), { let: { name: "double", value: double(path("input.n")), in: double(path("double")) } }),
      wrap: operation(LINE, result("decimal"), {
        let: { name: box, value: path("input.n"), in: { let: { name: "made", value: { [`${CORE}:operation:make`]: { definition: { [own("definition", "box")]: { t: "decimal" } }, properties: { item: path(box) } } }, in: path("made.item") } } },
      }),
      "small-check": operation(own("definition", "output-input"), result("boolean"), { boolean: true }),
      ruling: operation(LINE, [{ result: { value: "decimal", rules: [{ [own("rule", "small")]: "none" }], when: "always" } }], { let: { name: "small-rule", value: path("input.n"), in: path("small-rule") } }),
    },
    { small: { ...EVEN, "applies-to": ["output"], check: own("operation", "small-check") } },
  );
  assert.deepEqual(problems(file), []);
  mkdirSync(GENERATED, { recursive: true });
  const out = mkdtempSync(join(GENERATED, "names-"));
  try {
    assert.equal(buildContractSet([file], out).failed, false);
    const built = (await import(pathToFileURL(join(out, "lab.generated.ts")).href)) as Record<string, (input: unknown) => unknown>;
    const { Decimal } = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof import("../../contracts/runtime.ts");
    const input = { n: Decimal.of("3") };
    assert.equal(String(built["quad"]?.(input)), "12");
    assert.equal(String(built["wrap"]?.(input)), "3");
    assert.equal(String(built["ruling"]?.(input)), "3");
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
