import assert from "node:assert/strict";
import { test } from "node:test";
import { parseContract } from "./parse.ts";
import { readContract } from "./read.ts";

const contracts = new URL("../../contracts/", import.meta.url);

test("the three example contracts load into plain objects", () => {
  for (const [file, urn] of [
    ["account.domain-contract.yaml", "urn:domain:identity:account"],
    ["invoice.domain-contract.yaml", "urn:domain:billing:invoice"],
    ["shipment.domain-contract.yaml", "urn:domain:logistics:shipment"],
  ]) {
    assert.equal(readContract(new URL(file, contracts)).urn, urn);
  }
});

test("a large integer keeps its exact value in YAML and in JSON", () => {
  const big = 12345678901234567890n;
  assert.equal(parseContract("a.domain-contract.yaml", "limit: 12345678901234567890\n").limit, big);
  assert.equal(parseContract("a.domain-contract.json", '{"limit": 12345678901234567890}').limit, big);
});

test("a YAML contract and its JSON copy load the same", () => {
  const yaml = parseContract("a.domain-contract.yaml", "urn: urn:domain:x:y\nshape:\n  total: { type: integer, minimum: 0 }\n");
  const json = parseContract("a.domain-contract.json", '{"urn": "urn:domain:x:y", "shape": {"total": {"type": "integer", "minimum": 0}}}');
  assert.deepEqual(json, yaml);
});

test("a file with any other name is refused", () => {
  for (const name of ["x.yaml", "x.json", "x.domain-contract.yml", "x.domain-contract.pkl"]) {
    assert.throws(() => parseContract(name, "urn: x\n"), { message: `${name} is not a contract file: its name must end in .domain-contract.yaml or .domain-contract.json` });
  }
});

test("a contract that is not a mapping is refused", () => {
  assert.throws(() => parseContract("a.domain-contract.yaml", "- one\n- two\n"), { message: "a.domain-contract.yaml does not hold a mapping" });
});
