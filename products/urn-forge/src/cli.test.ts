import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

const build = (out: string, ...paths: string[]) => spawnSync(process.execPath, [cli, "build", "--out", out, ...paths], { encoding: "utf8" });
const EXAMPLES = ["account", "invoice", "shipment"].map((name) => at(`contracts/${name}.domain-contract.yaml`));
const files = (directory: string): Record<string, [string, number]> =>
  Object.fromEntries(readdirSync(directory).map((file) => [file, [readFileSync(join(directory, file), "utf8"), statSync(join(directory, file)).mtimeMs]]));

test("build writes the files of the three examples, and a second build changes no file", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    const first = build(out, ...EXAMPLES);
    assert.equal(first.status, 0, first.stderr);
    const names = ["account", "invoice", "shipment"].flatMap((name) => [`${name}.core.gen.ts`, `${name}.core.ts`, `${name}.gen.ts`]);
    assert.deepEqual(Object.keys(files(out)).sort(), names.sort());
    assert.deepEqual(first.stdout.trim().split("\n").sort(), names.map((name) => `wrote ${join(out, name)}`).sort());
    const before = files(out);
    const second = build(out, ...EXAMPLES);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(second.stdout, "");
    assert.deepEqual(files(out), before);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build writes nothing for a contract with findings, prints them and fails", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    const result = build(out, at("fixtures/schema/pattern.domain-contract.yaml"), EXAMPLES[0]!);
    assert.equal(result.status, 1);
    assert.ok(result.stdout.includes(`${at("fixtures/schema/pattern.domain-contract.yaml")}#/version pattern:`), result.stdout);
    assert.deepEqual(Object.keys(files(out)).sort(), ["account.core.gen.ts", "account.core.ts", "account.gen.ts"]);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build without --out or a path prints how to use it, and fails", () => {
  for (const args of [["build"], ["build", "--out"], ["build", "--out", "x"], ["build", EXAMPLES[0]!]]) {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.equal(result.status, 2, args.join(" "));
    assert.match(result.stderr, /^ {7}urn-forge build \[--strict\] --out <dir> <file or folder>\.\.\.$/m);
  }
});

const DOMAIN = at("fixtures/domain");

test("build turns a folder of domain contracts into one set, beside the old files it is given", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    const result = build(out, DOMAIN, EXAMPLES[0]!);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const names = Object.keys(files(out)).sort();
    for (const name of ["account.gen.ts", "math.gen.ts", "math.core.ts", "runtime.ts", "core.gen.ts", "core.core.ts", "fold.gen.ts"]) assert.ok(names.includes(name), name);
    assert.deepEqual(result.stdout.trim().split("\n").sort(), names.map((name) => `wrote ${join(out, name)}`).sort());
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build prints a domain path it cannot read the way check does, writes nothing for the set, and fails", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    const missing = at("fixtures/missing-folder");
    const result = build(out, DOMAIN, missing);
    assert.equal(result.status, 1);
    assert.match(result.stdout, new RegExp(`^${missing}# error load: `, "m"));
    assert.deepEqual(Object.keys(files(out)), []);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build --strict stops on a warning in a domain set", () => {
  const out = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    const result = spawnSync(process.execPath, [cli, "build", "--strict", "--out", out, DOMAIN], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.ok(Object.keys(files(out)).includes("math.gen.ts"));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("validate reads only the old format, and points a domain contract to check", () => {
  const file = at("fixtures/domain/math.contract.yaml");
  const result = run(file);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, `${file}# load: a domain contract is checked with urn-forge check\n`);
});
