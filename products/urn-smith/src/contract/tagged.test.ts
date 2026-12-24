import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { Decimal } from "../contracts/runtime.ts";
import { checkContractFile } from "./check-set.ts";
import { taggedContract } from "./tagged.ts";

const ABOUT = { description: "A part", intent: "Gives the test a part" };
const BOUND = "urn:urn-smith:core:rule:at-least-bound";
const LIST = "urn:urn-smith:core:definition:list-of";

test("none becomes an empty map or list, and any becomes each of the seven kinds", () => {
  const { value } = taggedContract({ uses: "none", definitions: { a: { "type-parameters": { t: "any", u: ["string"] }, rules: "none" } }, rules: { r: { "applies-to": "none" } }, operations: "none" });
  assert.deepEqual(value, {
    uses: {},
    definitions: { a: { "type-parameters": { t: ["boolean", "decimal", "string", "object", "array", "map", "union"], u: ["string"] }, rules: [] } },
    rules: { r: { "applies-to": [] } },
    operations: {},
  });
});

test("a type is named or applied, also as a type argument", () => {
  const { value } = taggedContract({ definitions: { a: { type: "object", properties: { x: { [LIST]: { t: { [LIST]: { t: "string" } } } } } } } });
  const inner = { kind: "applied", application: { [LIST]: { t: { kind: "named", name: "string" } } } };
  assert.deepEqual(value, { definitions: { a: { type: { kind: "named", name: "object" }, properties: { x: { kind: "applied", application: { [LIST]: { t: inner } } } } } } });
});

test("an argument is a text, a number, a flag, a list or a map", () => {
  const five = Decimal.of("5");
  const { value } = taggedContract({ operations: { o: { input: "string", outputs: [{ result: { value: "decimal", rules: [{ [BOUND]: { a: "x", b: five, c: true, d: ["y"], e: { f: five } } }, { [BOUND]: "none" }] } }] } } });
  const given = {
    a: { kind: "text", value: "x" },
    b: { kind: "number", value: five },
    c: { kind: "flag", value: true },
    d: { kind: "list", items: [{ kind: "text", value: "y" }] },
    e: { kind: "map", entries: { f: { kind: "number", value: five } } },
  };
  const outputs = [{ result: { value: { kind: "named", name: "decimal" }, rules: [{ [BOUND]: given }, { [BOUND]: {} }] } }];
  assert.deepEqual(value, { operations: { o: { input: { kind: "named", name: "string" }, outputs } } });
});

test("a value that is not a contract, and a field that no contract has, stay as they are", () => {
  for (const value of [undefined, null, "none", ["a"]]) assert.equal(taggedContract(value).value, value);
  const other = { extra: "none", contract: { rules: "none" }, definitions: { a: { extra: "string", identifier: "x" }, b: "none" } };
  assert.deepEqual(taggedContract(other).value, other);
});

test("a map that an author writes in the form of a tagged value gets no shortcut", () => {
  const { value } = taggedContract({ definitions: { a: { type: { kind: "named", name: "string" } } } });
  assert.deepEqual(value, { definitions: { a: { type: { kind: "applied", application: { kind: "named", name: "string" } } } } });
});

test("each path in a tagged contract gives the path that the author wrote", () => {
  const { written } = taggedContract({ definitions: { a: { type: { [LIST]: { t: "string" } }, rules: [{ [BOUND]: { d: ["y"], e: { items: "z" } } }] } } });
  const type = ["definitions", "a", "type"];
  const use = ["definitions", "a", "rules", 0, BOUND];
  assert.deepEqual(written([...type, "application", LIST, "t", "name"]), [...type, LIST, "t"]);
  assert.deepEqual(written([...type, "application"]), type);
  assert.deepEqual(written([...use, "d", "items", 0, "value"]), [...use, "d", 0]);
  assert.deepEqual(written([...use, "e", "entries", "items", "value"]), [...use, "e", "items"]);
  assert.deepEqual(written(["definitions", "b", "name"]), ["definitions", "b", "name"]);
});

const contractWith = (part: string, given: unknown): string => {
  const definition = { ...ABOUT, type: "decimal", "type-parameters": "none", rules: [{ [BOUND]: { bound: 1 } }] };
  const rule = { ...ABOUT, "applies-to": ["decimal"], check: "urn:acme:shop:operation:o", "failure-message": "Wrong", fix: "Change it", severity: "error" };
  const file = { contract: { namespace: "acme", domain: "shop", version: "1.0.0", ...ABOUT }, uses: { "urn:urn-smith:core": "0.1.0" }, definitions: { a: definition }, rules: { r: rule }, operations: "none" };
  const keys = part.split(" ");
  const last = keys.pop()!;
  const holder = keys.reduce<Record<string, unknown>>((at, key) => at[key] as Record<string, unknown>, file);
  holder[last] = given;
  return stringify(file);
};

test("a type argument that names two definitions is refused, as a type is", () => {
  const two = { [LIST]: { t: "string" }, "urn:urn-smith:core:definition:map-of": { t: "string" } };
  for (const [given, path] of [[two, ""], [{ [LIST]: { t: two } }, `/${LIST}/t`]] as const) {
    assert.deepEqual(
      checkContractFile("shop.contract.yaml", contractWith("definitions a type", given)).map(({ path: at, rule }) => [at, rule]),
      [[`/definitions/a/type${path}`, "urn:urn-smith:contract-checking:rule:one-entry"]],
    );
  }
});

test("type arguments of a name that is not a URN are not read, so the check of the names tells about the name", () => {
  const rule = "urn:urn-smith:contract-checking:rule";
  const nested = { function: { takes: { total: "decimal" }, gives: "decimal" } };
  for (const [given, path, broken] of [[{ x: { t: "string" } }, "/x", "known-part"], [nested, "/function", "known-part"], [{ decimal: { t: "none" } }, "/decimal", "type-arguments-match"]] as const) {
    const found = checkContractFile("shop.contract.yaml", contractWith("definitions a type", given));
    assert.ok(found.some((each) => each.path === `/definitions/a/type${path}` && each.rule === `${rule}:${broken}`), JSON.stringify(found));
  }
});

test("a wrong key keeps its own message where the value is wrong too", () => {
  const found = checkContractFile("shop.contract.yaml", contractWith("definitions a rules 0", { bound: "all" })).map(({ path, message }) => [path, message]);
  assert.equal(found.length, 2);
  assert.match(found[0]?.[1] ?? "", /^Key "bound": Must match urn:/u);
  assert.deepEqual(found[1], ["/definitions/a/rules/0/bound", "Must be none or a map"]);
});

test("a key that no contract can use keeps its own message, with a right value and with a wrong one", () => {
  const found = checkContractFile("shop.contract.yaml", contractWith("definitions a type-parameters", { constructor: ["string"], prototype: 5 })).map(({ path, message }) => [path, message]);
  const [at, key] = ["/definitions/a/type-parameters", "Must not use the key constructor, prototype or __proto__"];
  assert.deepEqual(found.sort(), [[`${at}/constructor`, key], [`${at}/prototype`, key]]);
});

test("a value that cannot be in its place is told what the place takes", () => {
  const none = (kind: string): string[] => [`Must be none or a ${kind}`, `Write none, or a ${kind}`];
  const type = ["Must be the name of a type, or a definition with its type arguments", "Write a kind such as string, or the URN of a definition"];
  const places: [string, unknown[], string[]][] = [
    ["uses", ["all", 5, true, null, ["x"]], none("map")],
    ["definitions", ["all", 5, ["x"]], none("map")],
    ["rules", ["all", null], none("map")],
    ["operations", ["all", ["x"]], none("map")],
    ["definitions a type-parameters", ["all", ["x"]], none("map")],
    ["definitions a type-parameters", [{ t: "all" }, { t: null }, { t: { x: "y" } }], ["Must be any or a list of kinds", "Write any, or a list of kinds"]],
    ["definitions a rules", ["all", { x: "y" }, null], none("list")],
    ["rules r applies-to", ["all", { x: "y" }], none("list")],
    [`definitions a rules 0 ${BOUND}`, ["all", 5, ["x"]], none("map")],
    ["definitions a type", [5, true, null, ["x"]], type],
    ["definitions a type", [{ [LIST]: { t: null } }], type],
    ["definitions a type", [{ decimal: "string" }, { [LIST]: { t: { decimal: "string" } } }], ["Must not have type arguments, because only a definition takes them", "Write only the name, or the URN of a definition"]],
    ["definitions a type", [{ [LIST]: "string" }, { [LIST]: { t: { [LIST]: "none" } } }], ["Must be a map that gives each type parameter its type", "Write each type parameter with its type, such as t: string"]],
    [`definitions a rules 0 ${BOUND} bound`, [null], ["Must be a text, a number, a boolean, a list or a map", "Write a value"]],
  ];
  for (const [part, values, expected] of places) {
    for (const value of values) {
      const [found, ...rest] = checkContractFile("shop.contract.yaml", contractWith(part, value)).filter(({ rule }) => rule === "urn:urn-smith:core:rule:value-fits-type");
      assert.deepEqual([found?.message, found?.fix, rest.length], [...expected, 0], `${part}: ${JSON.stringify(value)}`);
      assert.ok(found?.path.startsWith(`/${part.replaceAll(" ", "/")}`), found?.path);
    }
  }
});
