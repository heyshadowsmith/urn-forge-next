import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { implementation } from "./contract-checking.implementation.ts";
import type { ContractSet } from "./contract-checking.generated.ts";

const TEXT = readFileSync(new URL("../../../../../examples/invoice-management.contract.yaml", import.meta.url), "utf8");
const set = (name: string) => ({ value: { [name]: TEXT } as ContractSet });

test("the check of a set rule holds unless today's check finds a problem of that rule", () => {
  assert.equal(implementation.domainMatchesFileCheck(set("invoice-management.contract.yaml")), true);
  assert.equal(implementation.domainMatchesFileCheck(set("billing.contract.yaml")), false);
  assert.equal(implementation.typeMatchCheck(set("billing.contract.yaml")), true);
});
