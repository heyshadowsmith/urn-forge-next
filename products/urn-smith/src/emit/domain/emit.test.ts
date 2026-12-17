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

test("a rule of a contract is exported with its URN, severity, message and fix", () => {
  const text = emitContract(core, SET);
  assert.ok(
    text.includes(
      [
        "export const minimumRule: rt.Rule = {",
        '  urn: "urn:urn-smith:core:rule:minimum",',
        '  severity: "error",',
        '  message: ["Must be at least ", { parameter: "bound" }],',
        '  fix: ["Use ", { parameter: "bound" }, " or more"],',
        "};",
      ].join("\n"),
    ),
  );
});

test("the build writes the text of the core contract into core-contract.gen.ts, so the check reads no file", async () => {
  const { TOOL_FILES } = await import("./emit.ts");
  const text = readFileSync(new URL("../../contract/core.contract.yaml", import.meta.url), "utf8");
  assert.equal(TOOL_FILES["core-contract.gen.ts"]?.(), `export const CORE_CONTRACT = ${JSON.stringify(text)};\n`);
  assert.doesNotMatch(readFileSync(new URL("../../contract/header.ts", import.meta.url), "utf8"), /node:fs/);
});
