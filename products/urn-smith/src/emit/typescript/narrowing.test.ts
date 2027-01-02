import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { stringify } from "yaml";
import { typeErrors } from "../../shell/gate.ts";
import { buildContractSet } from "../../shell/build.ts";

const GENERATED = fileURLToPath(new URL("../../../generated/", import.meta.url));
const REQUIRED = "urn:urn-smith:core:rule:required-properties";
const D = (name: string): string => `urn:acme:club:definition:${name}`;
const about = { description: "A member of the club", intent: "Gives the test a narrowed object" };
const required = (...properties: string[]) => [{ [REQUIRED]: { properties } }];
const narrowed = (type: unknown, ...properties: string[]) => ({ ...about, type, "type-parameters": "none", rules: required(...properties) });

const CLUB = {
  contract: { namespace: "acme", domain: "club", version: "1.0.0", ...about },
  uses: { "urn:urn-smith:core": "0.1.0" },
  definitions: {
    person: { ...about, type: "object", "type-parameters": "none", properties: { name: "string", age: "decimal", "home-town": "string", friend: D("adult") }, rules: required("name") },
    adult: narrowed(D("person"), "name", "age"),
    neighbor: narrowed(D("adult"), "age", "home-town"),
    twin: narrowed(D("adult"), "age"),
    box: { ...about, type: "object", "type-parameters": { t: "any" }, properties: { item: "t", label: "string" }, rules: required("label") },
    full: narrowed({ [D("box")]: { t: "decimal" } }, "item"),
    filled: { ...narrowed({ [D("box")]: { t: "u" } }, "item"), "type-parameters": { u: "any" } },
  },
  rules: "none",
  operations: "none",
};

let out = "";
before(() => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "narrowing-"));
  assert.deepEqual(buildContractSet([{ name: "club.contract.yaml", text: stringify(CLUB) }], out).lines, []);
});
after(() => {
  rmSync(out, { recursive: true, force: true });
});

const errorsOf = (...lines: string[]): string[] => {
  const path = join(out, "use.ts");
  writeFileSync(path, ['import type * as club from "./club.generated.ts";', 'import type { Decimal } from "./runtime.ts";', ...lines, ""].join("\n"));
  const errors = typeErrors(out);
  rmSync(path);
  return errors;
};

test("a property that a narrowing requires is always there in its type", () => {
  assert.deepEqual(
    errorsOf(
      "export const age = (adult: club.Adult): Decimal => adult.age;",
      "export const both = (neighbor: club.Neighbor): [Decimal, string] => [neighbor.age, neighbor[\"home-town\"]];",
      "export const wide = (neighbor: club.Neighbor): club.Person => neighbor;",
      "export const friend = (person: club.Person): Decimal | undefined => person.friend?.age;",
      "export const item = (full: club.Full): Decimal => full.item;",
      "export const generic = (filled: club.Filled<string>): string => filled.item;",
    ),
    [],
  );
});

test("a property that no narrowing requires can still be missing", () => {
  assert.equal(errorsOf("export const age = (person: club.Person): Decimal => person.age;", 'export const town = (adult: club.Adult): string => adult["home-town"];').length, 2);
});

test("a narrowing names only the properties that the definition it narrows does not require", () => {
  const text = readFileSync(join(out, "club.generated.ts"), "utf8");
  assert.match(text, /^export type Adult = Person & Required<Pick<Person, "age">> & rt\.Checked/mu);
  assert.match(text, /^export type Neighbor = Adult & Required<Pick<Adult, "home-town">> & rt\.Checked/mu);
  assert.match(text, /^export type Twin = Adult & rt\.Checked/mu);
});
