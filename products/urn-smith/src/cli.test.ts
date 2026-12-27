import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { usageOf } from "./command.ts";
import { cli, generateAll, GENERATED } from "./shell/tally.ts";

const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const EXAMPLES = at("../../examples");
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

test("--help prints the usage and passes, for all commands, for a group and for one command", () => {
  for (const words of [[], ["check"], ["generate"], ["test", "scenarios"], ["verify"]]) {
    const { status, stdout, stderr } = run(...words, "--help");
    assert.deepEqual([status, stdout, stderr], [0, usageOf(words), ""], words.join(" "));
  }
});

test("a command line that is not understood prints the usage of its command, writes nothing and gives 2", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-options-"));
  try {
    for (const args of [[], ["validate", "a"], ["build", "--out", "out", EXAMPLES], ["test", EXAMPLES], ["check", "types", "--verbose", EXAMPLES], ["generate", "code", EXAMPLES], ["generate", "code", "--out", "--strict", EXAMPLES], ["challenge", "scenarios", "--base", "HEAD"]]) {
      const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { cwd: folder, encoding: "utf8" });
      assert.deepEqual([status, stdout, stderr], [2, "", usageOf(args)], args.join(" "));
    }
    assert.deepEqual(readdirSync(folder), []);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

const wrote = (output: string): string[] => output.split("\n").filter((line) => line.startsWith("wrote ")).sort();
const files = (directory: string): Record<string, [string, number]> =>
  Object.fromEntries(
    readdirSync(directory, { recursive: true, encoding: "utf8" })
      .filter((file) => statSync(join(directory, file)).isFile())
      .map((file) => [file, [readFileSync(join(directory, file), "utf8"), statSync(join(directory, file)).mtimeMs]]),
  );

before(() => mkdirSync(GENERATED, { recursive: true }));

test("the three generate commands write the files of the examples, a stub of each implementation and a scenario stub for each operation and each rule, and a second run changes no file", () => {
  const out = mkdtempSync(join(GENERATED, "commands-"));
  try {
    const first = generateAll(out, EXAMPLES);
    assert.equal(first.status, 0, first.stdout + first.stderr);
    const names = [...["account", "invoice", "shipment"].flatMap((name) => [`${name}-management.generated.ts`, `${name}-management.implementation.ts`]), "core.implementation.ts", "core.generated.ts", "case-folding.generated.ts", "i-regexp.ts", "runtime.ts", "time-zone-data.generated.ts", "tz-version.ts"];
    const stubs = [
      "account-management.features/active-under-limit-check.feature",
      "account-management.features/active-verified-check.feature",
      "account-management.features/verify-email.feature",
      "account-management.features/cannot-verify-email.feature",
      "account-management.features/record-failed-login.feature",
      "account-management.features/cannot-record-failed-login.feature",
      "account-management.features/suspend-account.feature",
      "account-management.features/cannot-suspend-account.feature",
      "account-management.features/restore-account.feature",
      "account-management.features/cannot-restore-account.feature",
      "account-management.features/deactivate-account.feature",
      "account-management.features/cannot-deactivate-account.feature",
      "account-management.features/evaluate-password-strength.feature",
      "invoice-management.features/billed-past-draft-check.feature",
      "invoice-management.features/subtotal-of-lines-check.feature",
      "invoice-management.features/taxed-past-draft-check.feature",
      "invoice-management.features/issue-invoice.feature",
      "invoice-management.features/cannot-issue-invoice.feature",
      "invoice-management.features/settle-invoice.feature",
      "invoice-management.features/cannot-settle-invoice.feature",
      "invoice-management.features/void-invoice.feature",
      "invoice-management.features/cannot-void-invoice.feature",
      "invoice-management.features/calculate-subtotal.feature",
      "invoice-management.features/calculate-total.feature",
      "shipment-management.features/weighed-past-manifest-check.feature",
      "shipment-management.features/dispatch-shipment.feature",
      "shipment-management.features/cannot-dispatch-shipment.feature",
      "shipment-management.features/start-local-delivery.feature",
      "shipment-management.features/cannot-start-local-delivery.feature",
      "shipment-management.features/confirm-delivery.feature",
      "shipment-management.features/cannot-confirm-delivery.feature",
      "shipment-management.features/report-exception.feature",
      "shipment-management.features/cannot-report-exception.feature",
      "shipment-management.features/resolve-exception.feature",
      "shipment-management.features/cannot-resolve-exception.feature",
      "shipment-management.features/calculate-estimated-transit-days.feature",
    ];
    assert.deepEqual(Object.keys(files(out)).sort(), [...names, ...stubs].sort());
    assert.deepEqual(wrote(first.stdout), [...names, ...stubs].map((name) => `wrote ${join(out, name)}`).sort());
    const before = files(out);
    const second = generateAll(out, EXAMPLES);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(second.stdout, "");
    assert.deepEqual(files(out), before);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

const DOMAIN = at("fixtures/test-contract-set");

test("the generate commands turn a folder of domain contracts into one set", () => {
  const out = mkdtempSync(join(GENERATED, "commands-"));
  try {
    const result = generateAll(out, DOMAIN);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const names = Object.keys(files(out)).sort();
    for (const name of ["math.generated.ts", "math.implementation.ts", "runtime.ts", "core.generated.ts", "core.implementation.ts", "case-folding.generated.ts"]) assert.ok(names.includes(name), name);
    assert.deepEqual(wrote(result.stdout), names.map((name) => `wrote ${join(out, name)}`).sort());
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("generate code prints a path it cannot read the way check contract does, writes nothing for the set, and fails", () => {
  const out = mkdtempSync(join(GENERATED, "commands-"));
  try {
    const missing = at("fixtures/missing-folder");
    const result = run("generate", "code", "--out", out, DOMAIN, missing);
    assert.equal(result.status, 1);
    assert.match(result.stdout, new RegExp(`^${missing}# error: breaks urn:urn-smith:contract-checking:rule:readable-path\\n {2}Must be a file or folder that can be read\\n {2}fix: Give the path of a contract file or of a folder\\n {2}cause: ENOENT: `, "mu"));
    assert.deepEqual(Object.keys(files(out)), []);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
