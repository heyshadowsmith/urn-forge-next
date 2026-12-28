import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { topicsOf, wrongUsageOf } from "./command.ts";
import { helpText } from "./help.ts";
import { cli, generateAll, withoutKept, GENERATED } from "./shell/tally.ts";

const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const EXAMPLES = at("../../examples");
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

test("--help prints the help and passes, for all commands, for a group and for one command", () => {
  for (const words of [[], ["check"], ["generate"], ["test", "scenarios"], ["verify"]]) {
    const { status, stdout, stderr } = run(...words, "--help");
    assert.deepEqual([status, stdout, stderr], [0, helpText(topicsOf([...words, "--help"])), ""], words.join(" "));
  }
});

test("a command line that is not understood says what is wrong, writes nothing and gives 2", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-options-"));
  try {
    for (const args of [[], ["validate", "a"], ["build", "--out", "out", EXAMPLES], ["test", EXAMPLES], ["check", "types", "--verbose", EXAMPLES], ["generate", "code", EXAMPLES], ["generate", "code", "--out", "--strict", EXAMPLES], ["challenge", "scenarios", "--base", "HEAD"]]) {
      const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { cwd: folder, encoding: "utf8" });
      assert.deepEqual([status, stdout, stderr], [2, "", wrongUsageOf(args)], args.join(" "));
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
    assert.equal(withoutKept(second.stdout), "");
    assert.equal(second.stdout.match(/^kept /gmu)?.length, 6);
    assert.ok(second.stdout.includes(`kept 13 files in ${join(out, "account-management.features")}, because a file that exists is never changed. To get a new stub, move the old file away first\n`), second.stdout);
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

test("generate contract-stub writes a contract that fails until it is written, and never touches one that exists", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-stub-"));
  try {
    const out = join(folder, "shop");
    const path = join(out, "billing.contract.yaml");
    const stub = () => run("generate", "contract-stub", "--out", out, "urn:acme:billing");
    const first = stub();
    assert.deepEqual([first.status, first.stdout, first.stderr], [0, `wrote ${path}\n`, ""]);
    assert.equal(run("check", "contract", out).status, 1);
    const before = files(folder);
    const second = stub();
    assert.deepEqual([second.status, second.stdout, second.stderr], [0, `kept ${path}, because a file that exists is never changed. To read the types and the rules, write a stub into another folder\n`, ""]);
    assert.deepEqual(files(folder), before);
    const found = { "urn:My_Org:billing": "My_Org", "urn:acme:core": "core", "urn:acme:Billing": "Billing", "urn:acme:delete": "delete", "urn:acme:true": "true", "urn:acme:123": "123" };
    for (const [urn, name] of Object.entries(found)) {
      const { status, stdout } = run("generate", "contract-stub", "--out", join(folder, "other"), urn);
      assert.equal(status, 1, urn);
      assert.ok(stdout.startsWith(`${urn} error: breaks `) && stdout.includes(`\n  found: ${name}\n`), stdout);
      assert.equal(stdout.match(/ error: breaks /gu)?.length, 1, stdout);
      assert.doesNotMatch(stdout, /quotes/u);
    }
    assert.deepEqual(files(folder), before);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("a contract stub with its texts written goes through each command that comes before the code", () => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "contract-stub-"));
  try {
    const path = join(folder, "billing.contract.yaml");
    run("generate", "contract-stub", "--out", folder, "urn:acme:billing");
    writeFileSync(path, readFileSync(path, "utf8").replace(/^( *(?:description|intent):)$/gmu, "$1 A text"));
    for (const command of [["check", "contract", "--strict"], ["generate", "code", "--out", folder], ["generate", "implementation-stub", "--out", folder], ["generate", "scenario-stubs", "--out", folder], ["check", "types"]]) {
      const { status, stdout, stderr } = run(...command, folder);
      assert.deepEqual([status, stderr], [0, ""], `${command.join(" ")}\n${stdout}`);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
