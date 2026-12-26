import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("shell/cli.ts", import.meta.url));
const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const USAGE = "usage: urn-smith build [--strict] --out <contract folder> <file or folder>...\n       urn-smith check [--strict] <file or folder>...\n       urn-smith test [--strict] [--base <ref>] <file or folder>...\n       urn-smith [build | check | test] --help\n";

test("--help prints the usage and passes, alone and after a command", () => {
  for (const args of [["--help"], ["build", "--help"], ["check", "--help"], ["test", "--help"]]) {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.deepEqual([result.status, result.stdout, result.stderr], [0, USAGE, ""], args.join(" "));
  }
});

test("an unknown or misplaced option prints the usage, and build then writes no folder", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-options-"));
  try {
    for (const args of [["check", "--verbose", EXAMPLES], ["build", "--out", "--strict", EXAMPLES], ["build", "--out", "out", EXAMPLES, "--strict"]]) {
      const result = spawnSync(process.execPath, [cli, ...args], { cwd: folder, encoding: "utf8" });
      assert.deepEqual([result.status, result.stdout, result.stderr], [2, "", USAGE], args.join(" "));
    }
    assert.deepEqual(readdirSync(folder), []);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("test without a path, or with --strict after another word, prints the usage and fails", () => {
  for (const args of [["test", at("../../examples/account-management.contract.yaml"), "--strict"], ["test", "--base", "HEAD", "--strict", "a"], ["test", "--strict"], ["test"]]) {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.equal(result.status, 2, args.join(" "));
    assert.equal(result.stderr, USAGE);
  }
});

test("the usage names only build, check and test, so validate prints it and fails", () => {
  for (const args of [["validate", at("../../examples/account-management.contract.yaml")], []]) {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.equal(result.status, 2, args.join(" "));
    assert.equal(result.stderr, USAGE);
  }
});

const build = (out: string, ...paths: string[]) => spawnSync(process.execPath, [cli, "build", "--out", out, ...paths], { encoding: "utf8" });
const wrote = (output: string): string[] => output.split("\n").filter((line) => line.startsWith("wrote ")).sort();
const EXAMPLES = at("../../examples");
const files = (directory: string): Record<string, [string, number]> =>
  Object.fromEntries(
    readdirSync(directory, { recursive: true, encoding: "utf8" })
      .filter((file) => statSync(join(directory, file)).isFile())
      .map((file) => [file, [readFileSync(join(directory, file), "utf8"), statSync(join(directory, file)).mtimeMs]]),
  );

test("build writes the files of the examples, a stub of each implementation and a scenario stub for each operation and each rule, and a second build changes no file", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-smith-"));
  try {
    const first = build(out, EXAMPLES);
    assert.equal(first.status, 0, first.stdout + first.stderr);
    const names = [...["account", "invoice", "shipment"].flatMap((name) => [`${name}-management.generated.ts`, `${name}-management.implementation.ts`]), "core.implementation.ts", "core.generated.ts", "case-folding.generated.ts", "i-regexp.ts", "runtime.ts", "time-zone-data.generated.ts", "tz-version.ts"];
    const stubs = [
      "account-management.features/active-under-limit-check.feature",
      "account-management.features/active-verified-check.feature",
      "account-management.features/verify-email.feature",
      "account-management.features/cannot-verify-email.feature",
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
    const second = build(out, EXAMPLES);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(second.stdout, "");
    assert.deepEqual(files(out), before);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build without --out or a path prints how to use it, and fails", () => {
  for (const args of [["build"], ["build", "--out"], ["build", "--out", "x"], ["build", EXAMPLES]]) {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.equal(result.status, 2, args.join(" "));
    assert.equal(result.stderr, USAGE);
  }
});

const DOMAIN = at("fixtures/test-contract-set");

test("build turns a folder of domain contracts into one set", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-smith-"));
  try {
    const result = build(out, DOMAIN);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const names = Object.keys(files(out)).sort();
    for (const name of ["math.generated.ts", "math.implementation.ts", "runtime.ts", "core.generated.ts", "core.implementation.ts", "case-folding.generated.ts"]) assert.ok(names.includes(name), name);
    assert.deepEqual(wrote(result.stdout), names.map((name) => `wrote ${join(out, name)}`).sort());
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build prints a domain path it cannot read the way check does, writes nothing for the set, and fails", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-smith-"));
  try {
    const missing = at("fixtures/missing-folder");
    const result = build(out, DOMAIN, missing);
    assert.equal(result.status, 1);
    assert.match(result.stdout, new RegExp(`^${missing}# error: breaks urn:urn-smith:contract-checking:rule:readable-path\\n {2}Must be a file or folder that can be read\\n {2}fix: Give the path of a contract file or of a folder\\n {2}cause: ENOENT: `, "mu"));
    assert.deepEqual(Object.keys(files(out)), []);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build --strict stops on a warning in a domain set", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-smith-"));
  try {
    const result = spawnSync(process.execPath, [cli, "build", "--strict", "--out", out, DOMAIN], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.ok(Object.keys(files(out)).includes("math.generated.ts"));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("test with --base and no ref, or no path after the ref, prints the usage and fails", () => {
  for (const args of [["test", "--base"], ["test", "--base", "HEAD"]]) {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.equal(result.status, 2, args.join(" "));
    assert.equal(result.stderr, USAGE);
  }
});
