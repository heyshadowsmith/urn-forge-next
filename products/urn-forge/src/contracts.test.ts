import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const contracts = new URL("../contracts/", import.meta.url);
const SCHEMA = "capability-domain-contract.meta.v1.json";
const EXAMPLES = ["account.domain-contract.yaml", "invoice.domain-contract.yaml", "shipment.domain-contract.yaml"];

test("the meta-schema and the three example contracts exist", () => {
  for (const file of [SCHEMA, ...EXAMPLES]) assert.ok(existsSync(new URL(file, contracts)), file);
});

test("the meta-schema has its published $id", () => {
  const schema = JSON.parse(readFileSync(new URL(SCHEMA, contracts), "utf8")) as { $id: unknown };
  assert.equal(schema.$id, "https://urn-forge.vercel.app/schemas/capability-domain-contract.meta.v1.json");
});
