import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("cli.ts", import.meta.url));
const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const run = (...paths: string[]) => spawnSync(process.execPath, [cli, "validate", ...paths], { encoding: "utf8" });

test("validate passes the three example contracts", () => {
  const result = run(...["account", "invoice", "shipment"].map((name) => at(`contracts/${name}.domain-contract.yaml`)));
  assert.equal(result.stdout, "");
  assert.equal(result.status, 0, result.stderr);
});

test("validate prints each finding with its file and path, and fails", () => {
  for (const [fixture, expected] of [
    ["fixtures/schema/pattern.domain-contract.yaml", "#/version pattern:"],
    ["fixtures/referential/lifecycle.domain-contract.yaml", "#/shape/status/enum/2 check 4:"],
    ["fixtures/referential/permanent-names.domain-contract.yaml", "#/derivations/1/name check 8:"],
    ["package.json", "# load:"],
    ["fixtures/missing.domain-contract.yaml", "# load:"],
  ] as const) {
    const result = run(at(fixture));
    assert.equal(result.status, 1, fixture);
    assert.ok(result.stdout.startsWith(`${at(fixture)}${expected}`), result.stdout);
  }
});

test("validate checks every path it is given", () => {
  const result = run(at("contracts/account.domain-contract.yaml"), at("fixtures/schema/pattern.domain-contract.yaml"), at("fixtures/schema/type.domain-contract.yaml"));
  assert.equal(result.status, 1);
  assert.equal(result.stdout.trim().split("\n").length, 2, result.stdout);
});

test("validate without a path prints how to use it, and fails", () => {
  const result = run();
  assert.equal(result.status, 2);
  assert.match(result.stderr, /usage: urn-forge validate <file>\.\.\./);
});
