import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { checkContractFiles, type ContractFile } from "../../contract/check-set.ts";
import { GENERATED } from "../../gate.ts";
import { buildModels, checkingModel, coreModel, scenarioModel } from "../../model/normalize.ts";
import { buildContractSet } from "./build.ts";
import { emitContract, namedParts } from "./emit.ts";
import { generatedNames } from "./names.ts";

const CORE = "urn:urn-smith:core";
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
const result = (value: string): unknown => [{ result: { value, rules: "none", when: "always" } }];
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
  tally: operation(LINE, [{ empty: { value: "none", rules: "none", when: { [`${CORE}:operation:equals`]: { left: path("input.n"), right: { decimal: 0 } } } } }, { full: { value: "decimal", rules: "none", when: "otherwise" } }], "none"),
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

test("the list of generated names holds each export of a generated file and no other name", () => {
  const files = [
    [lab()],
    ...FOLDERS.map((folder) =>
      readdirSync(folder)
        .filter((name) => name.endsWith(".contract.yaml"))
        .map((name) => ({ name, text: readFileSync(join(folder, name), "utf8") })),
    ),
  ];
  const sets = files.map((set) => Object.values(buildModels(set).models ?? {}));
  const core = coreModel();
  for (const model of [...sets.flat(), core, checkingModel(), scenarioModel()]) {
    const set = [...(sets.find((each) => each.includes(model)) ?? [model]), ...(model === core ? [] : [core])];
    const written = [...emitContract(model, set).matchAll(/^export (type|interface|const|function) (\w+)/gmu)].map(([, kind = "", name = ""]) => `${kind === "type" || kind === "interface" ? "type" : "value"} ${name}`);
    assert.deepEqual(generatedNames(namedParts(model)).map(({ space, text }) => `${space} ${text}`).sort(), written.sort(), model.contract.urn);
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
