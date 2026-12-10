import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import type { ContractFile } from "../../contract/header.ts";
import { typeErrors } from "../../gate.ts";
import type { DomainModel } from "../../model/model.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { emitContract } from "./emit.ts";
import { camel } from "./names.ts";
import type { Parsed } from "./runtime.ts";

const file = (domain: string, callers: string, uses: string[], definitions: string[]): ContractFile => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.2.0",
    `  description: The ${domain} of the test`,
    "  intent: Gives the test a contract to emit",
    "  compatibility:",
    `    callers: ${callers}`,
    ...(uses.length === 0 ? ["uses: none"] : ["uses:", ...uses.map((line) => `  ${line}`)]),
    "definitions:",
    ...definitions.map((line) => `  ${line}`),
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const definition = (name: string, lines: string[]): string[] => [`${name}:`, "  description: A part of the test", "  intent: Gives the test a part", ...lines.map((line) => `  ${line}`)];

const MONEY = file("money", "refuse-unknown", ["urn:urn-forge:core: 0.1.0"], [
  ...definition("amount", ["type: decimal", "type-parameters: none", "rules:", "  - urn:urn-forge:core:rule:scale:", "      digits: 2"]),
  ...definition("price", ["type: object", "type-parameters: none", "properties:", "  amount: urn:acme:money:definition:amount", "rules: none"]),
]);

const BILLING = file("billing", "ignore-unknown", ["urn:acme:money: 1.2.0", "urn:urn-forge:core: 0.1.0"], [
  ...definition("cents", ["type: urn:acme:money:definition:amount", "type-parameters: none", "rules:", "  - urn:urn-forge:core:rule:minimum:", "      bound: 1.5"]),
  ...definition("line", [
    "type: object",
    "type-parameters: none",
    "properties:",
    "  id: string",
    "  price: urn:acme:billing:definition:cents",
    "  note: string",
    "identifier: id",
    "rules:",
    "  - urn:urn-forge:core:rule:required:",
    "      properties:",
    "        - id",
    "        - price",
  ]),
  ...definition("lines", ["type:", "  urn:urn-forge:core:definition:list-of:", "    t: urn:acme:billing:definition:line", "type-parameters: none", "rules: none"]),
  ...definition("box", [
    "type: object",
    "type-parameters:",
    "  t: any",
    "properties:",
    "  content: t",
    "rules:",
    "  - urn:urn-forge:core:rule:required:",
    "      properties:",
    "        - content",
  ]),
  ...definition("boxed-line", ["type:", "  urn:acme:billing:definition:box:", "    t: urn:acme:billing:definition:line", "type-parameters: none", "rules: none"]),
  ...definition("tree", [
    "type: object",
    "type-parameters: none",
    "properties:",
    "  name: string",
    "  children: urn:acme:billing:definition:forest",
    "rules:",
    "  - urn:urn-forge:core:rule:required:",
    "      properties:",
    "        - name",
  ]),
  ...definition("forest", ["type: array", "type-parameters: none", "items: urn:acme:billing:definition:tree", "rules: none"]),
  ...definition("index", ["type: map", "type-parameters: none", "keys: string", "values: urn:acme:billing:definition:cents", "rules: none"]),
  ...definition("amount-or-text", ["type: union", "type-parameters: none", "variants:", "  amount: decimal", "  text: string", "  lines: urn:acme:billing:definition:lines", "rules: none"]),
  ...definition("tagged", ["type: union", "type-parameters: none", "variants:", "  line: urn:acme:billing:definition:line", "  tree: urn:acme:billing:definition:tree", "tag: kind", "rules: none"]),
  ...definition("status", ["type: string", "type-parameters: none", "rules:", "  - urn:urn-forge:core:rule:enum:", "      choices:", "        - draft", "        - paid"]),
]);

const built = buildModels([MONEY, BILLING]).models ?? {};
const money = built["money.contract.yaml"] as DomainModel;
const billing = built["billing.contract.yaml"] as DomainModel;
const core = coreModel();
const SET = [core, money, billing];

const CHECKS: Record<string, string> = {
  "minimum-check": "return input.value.compare(input.bound) >= 0;",
  "scale-check": "return input.value.scaleOf() <= Number(input.digits.toString());",
  "required-check": "return input.properties.every((name: string) => Object.hasOwn(input.value, name));",
  "enum-check": "return input.choices.some((choice: unknown) => choice === input.value);",
};

const stubs = (): string =>
  Object.values(core.rules)
    .map((rule) => rule.check.split(":").at(-1) ?? "")
    .map((name) => `export function ${camel(name)}(input: any): boolean {\n  ${CHECKS[name] ?? "return input !== undefined;"}\n}\n`)
    .join("\n");

const RUNTIME = fileURLToPath(new URL("runtime.ts", import.meta.url));
const SCRATCH = fileURLToPath(new URL("../../../generated/", import.meta.url));

const written = (): string => {
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "emit-"));
  copyFileSync(RUNTIME, join(directory, "runtime.ts"));
  writeFileSync(join(directory, "core.gen.ts"), `${emitContract(core, SET)}\n${stubs()}`);
  writeFileSync(join(directory, "money.gen.ts"), emitContract(money, SET));
  writeFileSync(join(directory, "billing.gen.ts"), emitContract(billing, SET));
  return directory;
};

type Module = Record<string, unknown>;

const parser = (module: Module, runtime: Module) => (name: string, input: unknown) => (runtime["parse"] as (schema: unknown, input: unknown) => Parsed<unknown>)(module[name], input);

test("a gen file imports each contract it uses as one namespace, and the runtime", () => {
  const text = emitContract(billing, SET);
  assert.match(text, /^import \* as v from "valibot";\nimport \* as rt from "\.\/runtime\.ts";\nimport \* as core from "\.\/core\.gen\.ts";\nimport \* as money from "\.\/money\.gen\.ts";\n/);
});

test("each definition has a written-out type and a branded schema, with the contract's words in its doc", () => {
  const text = emitContract(billing, SET);
  assert.ok(text.includes(["/**", " * A part of the test", " *", " * @intent Gives the test a part", " * @see urn:acme:billing:definition:line", " */", "export type Line = {"].join("\n")));
  assert.ok(text.includes(['  id: string;', '  price: Cents;', '  note?: string;', '} & v.Brand<"urn:acme:billing:definition:line">;'].join("\n")));
  assert.ok(text.includes('export type Cents = money.Amount & v.Brand<"urn:acme:billing:definition:cents">;'));
  assert.ok(text.includes('rt.ruleCheck(core.minimumRule, core.minimumCheck, { bound: rt.Decimal.of("1.5") })'));
  assert.ok(text.includes("export type BoxedLine = Box<Line> & v.Brand"));
  assert.ok(text.includes("export const boxSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, Box<T>> =>"));
});

test("a rule of a contract is exported with its URN, severity, message and fix", () => {
  const text = emitContract(core, SET);
  assert.ok(
    text.includes(
      [
        "export const minimumRule: rt.Rule = {",
        '  urn: "urn:urn-forge:core:rule:minimum",',
        '  severity: "error",',
        '  message: ["Must be at least ", { parameter: "bound" }],',
        '  fix: ["Use ", { parameter: "bound" }, " or more"],',
        "};",
      ].join("\n"),
    ),
  );
});

test("a definition comes after the ones it uses, and only a reference in a cycle is lazy", () => {
  const text = emitContract(billing, SET);
  const at = (name: string): number => text.indexOf(`export const ${name}Schema`);
  assert.ok(at("Cents") < at("Line") && at("Line") < at("Lines"));
  assert.equal(text.split("v.lazy(").length - 1, 1);
});

test("the gen files type-check", () => {
  const directory = written();
  try {
    assert.deepEqual(typeErrors(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the schemas parse values with every rule of their definitions", async () => {
  const directory = written();
  try {
    const parse = parser((await import(join(directory, "billing.gen.ts"))) as Module, (await import(join(directory, "runtime.ts"))) as Module);
    const ok = (name: string, input: unknown): unknown => {
      const result = parse(name, input);
      if (!result.ok) throw new Error(`${name} ${JSON.stringify(input)} ${JSON.stringify(result)}`);
      return JSON.parse(JSON.stringify(result.value));
    };
    const issues = (name: string, input: unknown): string[][] => {
      const result = parse(name, input);
      return result.ok ? [] : result.issues.map((issue) => [issue.rule, issue.path.join("/")]);
    };
    assert.deepEqual(ok("LineSchema", { id: "a", price: 2, extra: true }), { id: "a", price: "2" });
    assert.deepEqual(issues("LineSchema", { price: 1 }), [["urn:urn-forge:core:rule:minimum", "price"]]);
    assert.deepEqual(issues("LineSchema", { price: 2 }), [["urn:urn-forge:core:rule:required", ""]]);
    assert.deepEqual(issues("LineSchema", { id: "a", price: 2.001 }), [["urn:urn-forge:core:rule:scale", "price"]]);
    assert.deepEqual(ok("LinesSchema", [{ id: "a", price: 2 }]), [{ id: "a", price: "2" }]);
    assert.deepEqual(ok("BoxedLineSchema", { content: { id: "a", price: 2 } }), { content: { id: "a", price: "2" } });
    assert.deepEqual(ok("TreeSchema", { name: "a", children: [{ name: "b", children: [] }] }), { name: "a", children: [{ name: "b", children: [] }] });
    assert.deepEqual(issues("TreeSchema", { name: "a", children: [{ children: [] }] }), [["urn:urn-forge:core:rule:required", "children/0"]]);
    assert.deepEqual(ok("IndexSchema", { a: 2 }), { a: "2" });
    assert.deepEqual([ok("AmountOrTextSchema", 5), ok("AmountOrTextSchema", "x"), ok("AmountOrTextSchema", [])], ["5", "x", []]);
    assert.deepEqual(ok("TaggedSchema", { kind: "tree", name: "a" }), { kind: "tree", name: "a" });
    assert.deepEqual(issues("StatusSchema", "late"), [["urn:urn-forge:core:rule:enum", ""]]);
    assert.deepEqual(ok("StatusSchema", "paid"), "paid");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("refuse-unknown fails on a key the object doesn't list", async () => {
  const directory = written();
  try {
    const parse = parser((await import(join(directory, "money.gen.ts"))) as Module, (await import(join(directory, "runtime.ts"))) as Module);
    const result = parse("PriceSchema", { amount: 1, extra: true });
    assert.deepEqual(result.ok ? [] : result.issues.map((issue) => [issue.rule, issue.path.join("/")]), [["urn:urn-forge:core:issue:unknown-key", "extra"]]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
