import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("cli.ts", import.meta.url));
const contracts = fileURLToPath(new URL("../contracts/", import.meta.url));

test("CI validates the urnforge contracts with the three examples", () => {
  const found = readdirSync(contracts, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".domain-contract.yaml"))
    .sort();
  assert.deepEqual(found, ["account.domain-contract.yaml", "invoice.domain-contract.yaml", "shipment.domain-contract.yaml", "urnforge/commit-rules.domain-contract.yaml", "urnforge/doctor.domain-contract.yaml", "urnforge/gh.domain-contract.yaml", "urnforge/linter.domain-contract.yaml", "urnforge/parser.domain-contract.yaml", "urnforge/pr-request.domain-contract.yaml", "urnforge/ratchet.domain-contract.yaml", "urnforge/why-guard.domain-contract.yaml"]);
  const result = spawnSync(process.execPath, [cli, "validate", ...found.map((file) => `${contracts}${file}`)], { encoding: "utf8" });
  assert.equal(result.stdout, "");
  assert.equal(result.status, 0, result.stderr);
});
