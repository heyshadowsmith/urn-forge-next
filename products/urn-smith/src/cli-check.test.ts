import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { atEachPlace } from "./shell/tally.ts";

const cli = fileURLToPath(new URL("shell/cli.ts", import.meta.url));
const at = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));
const run = (...args: string[]) => spawnSync(process.execPath, [cli, "check", "contract", ...args], { encoding: "utf8" });
const RULE = "urn:urn-smith:contract-checking:rule";

const contract = (domain: string, uses: string, type: string, deprecated = false): string =>
  [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.0.0",
    "  description: A domain of the test",
    "  intent: Gives the command a contract",
    uses === "none" ? "uses: none" : `uses:\n  ${uses}: 1.0.0`,
    "definitions:",
    "  line:",
    "    description: A line",
    "    intent: Names a line",
    `    type: ${type}`,
    "    type-parameters: none",
    "    rules: none",
    ...(deprecated ? ["    deprecated: true"] : []),
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const folder = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), "urn-smith-check-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(root, name, ".."), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
};

test("check contract passes a folder of contracts that pass, and prints nothing", () => {
  const result = run(at("fixtures/test-contract-set"));
  assert.equal(result.stdout, "");
  assert.equal(result.status, 0, result.stderr);
});

test("check contract gives all of a long output to a program that reads it late", async () => {
  const count = 1500;
  const line = "    description: A line\n    intent: Names a line\n    type: strng\n    type-parameters: none\n    rules: none\n";
  const long = contract("long", "none", "strng").replace(/ {2}line:\n(?: {4}.*\n)+/u, () => Array.from({ length: count }, (_, index) => `  line-${String(index)}:\n${line}`).join(""));
  const root = folder({ "long.contract.yaml": long });
  try {
    const child = spawn(process.execPath, [cli, "check", "contract", root]);
    let stdout = "";
    child.stdout.setEncoding("utf8").on("data", (text: string) => (stdout += text));
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4000);
    const [status] = (await once(child, "close")) as [number];
    assert.equal(status, 1);
    assert.equal(stdout.split("\n").filter((text) => text.includes(" error: ")).length, count);
    assert.ok(stdout.endsWith("\n"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("check coverage reports each operation and each rule with no scenario as a gap once its domain has a features folder", () => {
  const domain = mkdtempSync(join(tmpdir(), "urn-smith-domain-"));
  try {
    cpSync(at("fixtures/test-contract-set"), domain, { recursive: true });
    for (const file of readdirSync(domain).filter((name) => name.endsWith(".contract.yaml"))) mkdirSync(join(domain, file.replace(".contract.yaml", ".features")));
    for (const file of readdirSync(domain).filter((name) => name.endsWith(".features"))) writeFileSync(join(domain, file, "empty.feature"), "");
    const result = spawnSync(process.execPath, [cli, "check", "coverage", domain], { encoding: "utf8" });
    assert.equal(result.status, 1);
    const gaps = atEachPlace(result.stdout)
      .split("\n")
      .filter((line) => line.includes(":covered-"))
      .map((line) => line.replace(domain, "").replace(/ error: breaks urn:urn-smith:scenario-checking:rule:(\S+)$/u, " $1"));
    assert.deepEqual(gaps.toSorted(), [
      "/checks.contract.yaml#/operations/total-check/outputs/0 covered-output",
      "/checks.contract.yaml#/rules/total covered-rule",
      "/limits.contract.yaml#/operations/halt/outputs/0 covered-output",
      "/limits.contract.yaml#/operations/within/outputs/0 covered-output",
      "/math.contract.yaml#/operations/add/outputs/0 covered-output",
      "/payments.contract.yaml#/rules/has-id covered-rule",
    ]);
  } finally {
    rmSync(domain, { recursive: true, force: true });
  }
});

test("check contract reads each contract file in each folder as one set, and prints each problem with its file, path, severity and rule", () => {
  const root = folder({ "billing.contract.yaml": contract("billing", "urn:acme:catalog", "urn:acme:catalog:definition:lines"), "nested/catalog.contract.yaml": contract("catalog", "none", "string"), "notes.yaml": "not: a contract" });
  try {
    const result = run(root);
    assert.equal(result.status, 1);
    assert.equal(
      result.stdout,
      `${join(root, "billing.contract.yaml")}:13#/definitions/line/type error: breaks ${RULE}:known-part\n  Must be a type that exists\n  found: urn:acme:catalog:definition:lines\n  nearest: urn:acme:catalog:definition:line\n`,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("check contract prints its problems in the same order on each computer, whatever its language", () => {
  const broken = (domain: string): string => contract(domain, "none", "strin");
  const root = folder({ "b/billing.contract.yaml": broken("billing"), "C/catalog.contract.yaml": broken("catalog") });
  try {
    const { stdout } = run(root);
    assert.ok(stdout.startsWith(`${join(root, "C/catalog.contract.yaml")}:`), stdout);
    assert.ok(stdout.includes(join(root, "b/billing.contract.yaml")), stdout);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a warning fails check contract only with --strict", () => {
  const root = folder({ "billing.contract.yaml": contract("billing", "urn:acme:catalog", "urn:acme:catalog:definition:line"), "catalog.contract.yaml": contract("catalog", "none", "string", true) });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, new RegExp(`#/definitions/line/type warning: breaks ${RULE}:deprecated-part\\n {2}`, "u"));
    assert.equal(run("--strict", root).status, 1);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("check contract reports a path that it cannot read, and fails", () => {
  const missing = at("fixtures/missing.contract.yaml");
  const result = run(missing);
  assert.equal(result.status, 1);
  assert.match(result.stdout, new RegExp(`^${missing}# error: breaks ${RULE}:readable-path\\n {2}Must be a file or folder that can be read\\n {2}cause: ENOENT: `, "u"), result.stdout);
});

test("check contract without a path prints how to use it, and fails", () => {
  for (const args of [[], ["--strict"]]) {
    const result = run(...args);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /^ {2}usage: urn-smith check contract \[--strict\] <file or folder>\.\.\.$/mu);
  }
});

test("each problem of check contract says that its place breaks a rule URN, then gives the message, what it found, what is allowed and what is nearest, each on its own line", () => {
  const root = folder({ "billing.contract.yaml": contract("billing", "urn:acme:catalog", "urn:acme:catalog:definition:lines").replace("  description: A domain of the test\n", "  descriptionx: A domain of the test\n") });
  try {
    const lines = run(at("fixtures/missing.contract.yaml"), root).stdout.split("\n").filter((line) => line !== "");
    const heads = lines.flatMap((line, i) => (line.startsWith("  ") ? [] : [i]));
    assert.ok(heads.length >= 2, lines.join("\n"));
    for (const i of heads) {
      assert.match(lines[i] ?? "", /^\S+ (error|warning): breaks urn:urn-smith:\S+$/u, lines[i]);
      assert.match(lines[i + 1] ?? "", /^ {2}Must \S/u, lines[i]);
      const labels = lines.slice(i + 2, heads.find((head) => head > i)).flatMap((line) => /^ {2}(\w+):/u.exec(line)?.[1] ?? []);
      assert.deepEqual(labels, ["found", "allowed", "nearest", "cause"].filter((label) => labels.includes(label)), lines[i]);
      assert.ok(!labels.includes("fix"), lines[i]);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("check contract refuses two contracts of a set that share a domain, and a domain that URN Smith ships a file for", () => {
  const plain = (namespace: string, domain: string): string => contract(domain, "none", "string").replace("  namespace: acme\n", `  namespace: ${namespace}\n`);
  const shared = folder({ "a/ledger.contract.yaml": plain("acme", "ledger"), "b/ledger.contract.yaml": plain("other", "ledger") });
  const shipped = folder({ "case-folding.contract.yaml": plain("acme", "case-folding"), "core.contract.yaml": plain("acme", "core") });
  try {
    const first = run(shared);
    assert.equal(first.status, 1, first.stdout);
    assert.match(first.stdout, new RegExp(`b/ledger\\.contract\\.yaml:3#/contract/domain error: breaks ${RULE}:unique-domain\\n {2}Must be a domain that no other contract of the set has, because the domain names the generated files, and urn:acme:ledger has this one\\n {2}found: ledger\\n`, "u"), first.stdout);
    const second = run(shipped);
    assert.equal(second.status, 1, second.stdout);
    assert.match(second.stdout, new RegExp(`case-folding\\.contract\\.yaml:3#/contract/domain error: breaks ${RULE}:free-domain-name\\n {2}Must not be the name of a file that URN Smith ships, such as case-folding\\n {2}found: case-folding\\n`, "u"), second.stdout);
    assert.match(second.stdout, new RegExp(`core\\.contract\\.yaml:3#/contract/domain error: breaks ${RULE}:unique-domain\\n {2}.*\\n {2}found: core\\n`, "u"), second.stdout);
  } finally {
    rmSync(shared, { recursive: true, force: true });
    rmSync(shipped, { recursive: true, force: true });
  }
});

const LINE = contract("billing", "none", "decimal");

test("every command refuses a folder that holds no contract", () => {
  const root = folder({ "notes/readme.yaml": "contract: none\n" });
  try {
    const place = `${root}# error: breaks ${RULE}:contract-in-folder\n  Must be a folder that holds a contract file\n`;
    for (const name of ["check contract", "check changes", "check scenarios", "check coverage", "check types", "check purity", "check waivers", "test scenarios", "test inputs", "challenge scenarios", "verify", `generate code --out ${join(root, "out")}`]) {
      const result = spawnSync(process.execPath, [cli, ...name.split(" "), root], { encoding: "utf8" });
      assert.deepEqual([result.status, result.stdout], [1, `${place}${name === "verify" ? "stopped at urn-smith check contract\n" : ""}`], name);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a file of a folder that holds a contract under another name gives a warning with its new name, from check contract only", () => {
  const root = folder({ "money.contract.yaml": contract("money", "none", "decimal"), "deep/billing.yaml": LINE, "other.contract.yml": LINE, "list.yaml": "- contract\n", "ci.yml": "contract:\n  image: node\n" });
  try {
    const warning = (name: string): string => `${join(root, name)}# warning: breaks ${RULE}:contract-file-name\n  Must be named billing.contract.yaml, because the commands leave out a contract with another file name\n`;
    const usual = run(root);
    const strict = run("--strict", root);
    assert.deepEqual([usual.status, usual.stdout], [0, `${warning("deep/billing.yaml")}  also: ${join(root, "other.contract.yml")}#\n`]);
    assert.deepEqual([strict.status, strict.stdout], [1, usual.stdout]);
    const { status, stdout } = spawnSync(process.execPath, [cli, "check", "coverage", root], { encoding: "utf8" });
    assert.deepEqual([status, stdout], [0, ""]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a folder that holds only a contract under another name fails, and still names that file", () => {
  const root = folder({ "billing.yaml": LINE });
  try {
    const result = run(root);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /contract-in-folder\n[^]*billing\.yaml# warning: breaks [^\n]*contract-file-name\n/u);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
