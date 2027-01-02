import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { DomainModel } from "../../model/model.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { emitContract } from "./emit.ts";

const FIXTURE = new URL("../../../fixtures/emitter/", import.meta.url);

const files = ["money", "billing"].map((domain) => ({ name: `${domain}.contract.yaml`, text: readFileSync(new URL(`${domain}.contract.yaml`, FIXTURE), "utf8") }));
const built = buildModels(files).models ?? {};
const billing = built["billing.contract.yaml"] as DomainModel;
const core = coreModel();
const SET = [core, built["money.contract.yaml"] as DomainModel, billing];

test("each definition has the contract's words in its doc", () => {
  const text = emitContract(billing, SET);
  assert.ok(text.includes(["/**", " * A part of the test", " *", " * @intent Gives the test a part", " * @see urn:acme:billing:definition:line", " */", "export type LineFields = {"].join("\n")));
});

test("a generic list, map or object is an interface, so that a type can reach itself through it", () => {
  const text = emitContract(core, SET);
  assert.ok(text.includes('export interface ListOf<T> extends ReadonlyArray<T>, Partial<v.Brand<"urn:urn-smith:core:definition:list-of">> {}'));
  assert.ok(text.includes('export interface MapOf<T> extends rt.Checked<"urn:urn-smith:core:definition:map-of"> { readonly [key: string]: T }'));
  assert.match(emitContract(billing, SET), /export interface (\w+)<T> extends \1Fields<T>, rt\.Checked<"urn:acme:billing:definition:/u);
});

test("a rule of a contract is exported with its URN, severity and message", () => {
  const text = emitContract(core, SET);
  assert.ok(
    text.includes(
      [
        "export const atLeastBoundRule: rt.Rule = {",
        '  urn: "urn:urn-smith:core:rule:at-least-bound",',
        '  severity: "error",',
        '  message: ["Must be at least ", { parameter: "bound" }],',
        "};",
      ].join("\n"),
    ),
  );
});

test("the build writes the read value of the core contract into core-contract.generated.ts, so the check reads and parses no file", async () => {
  const { OWN_CONTRACT_FILES } = await import("../../shell/own-contracts.ts");
  const { readYaml } = await import("../../contract/read.ts");
  const { CORE_CONTRACT } = await import("../../contracts/core-contract.generated.ts");
  const text = readFileSync(new URL("../../contracts/core.contract.yaml", import.meta.url), "utf8");
  assert.deepEqual(CORE_CONTRACT, readYaml(text).value);
  assert.match(OWN_CONTRACT_FILES["core-contract.generated.ts"]?.() ?? "", /^import \{ Decimal \} from "\.\/runtime\.ts";\n\nexport const CORE_CONTRACT: Record<string, unknown> = \{/u);
  const header = readFileSync(new URL("../../contract/check-set.ts", import.meta.url), "utf8");
  assert.doesNotMatch(header, /node:fs/);
  assert.doesNotMatch(header, /readContract\(CORE\)/);
});

test("the imports of a generated file follow their letters, and not the language of the computer", () => {
  const named = files.map(({ name, text }) => ({ name: name.replace("money", "co-signer"), text: text.replace("domain: money", "domain: co-signer").replaceAll("urn:acme:money", "urn:acme:co-signer") }));
  const models = buildModels(named).models ?? {};
  const text = emitContract(models["billing.contract.yaml"] as DomainModel, [core, ...Object.values(models)]);
  assert.deepEqual([...text.matchAll(/^import \* as (\w+) from "\.\/[\w-]+\.generated\.ts";$/gmu)].map(([, name]) => name), ["coSigner", "core"]);
});
