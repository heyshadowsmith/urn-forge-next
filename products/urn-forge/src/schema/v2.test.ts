import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Ajv2020 } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse } from "yaml";

const schemaFile = new URL("../../contracts/capability-domain-contract.meta.v2.json", import.meta.url);
const fixture = new URL("../../fixtures/v2/valid.domain-contract.yaml", import.meta.url);

test("the version 2 meta-schema compiles with the product's Ajv settings and accepts the valid version 2 fixture", () => {
  assert.ok(existsSync(schemaFile), "contracts/capability-domain-contract.meta.v2.json is missing");
  const ajv = new Ajv2020({ allErrors: true, strictTypes: false });
  addFormats(ajv);
  const validate = ajv.compile(JSON.parse(readFileSync(schemaFile, "utf8")));
  const contract: unknown = parse(readFileSync(fixture, "utf8"));
  assert.ok(validate(contract), JSON.stringify(validate.errors));
});

test("the version 1 meta-schema does not accept the valid version 2 fixture", async () => {
  const { checkSchema } = await import("./check.ts");
  const { readContract } = await import("../load/read.ts");
  assert.notDeepEqual(checkSchema(readContract(fixture)), []);
});
