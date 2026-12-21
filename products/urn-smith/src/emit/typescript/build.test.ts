import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { RESERVED_DOMAINS, type ContractFile } from "../../contract/check-set.ts";
import { GENERATED, lintErrors, typeErrors } from "../../gate.ts";
import { buildContractSet } from "./build.ts";
import * as rt from "../../contracts/runtime.ts";

const FIXTURES = fileURLToPath(new URL("../../../fixtures/test-contract-set/", import.meta.url));

const fixtures = (): ContractFile[] =>
  readdirSync(FIXTURES)
    .filter((file) => file.endsWith(".contract.yaml"))
    .sort()
    .map((file) => ({ name: join(FIXTURES, file), text: readFileSync(join(FIXTURES, file), "utf8") }));

const scratch = (): string => {
  mkdirSync(GENERATED, { recursive: true });
  return mkdtempSync(join(GENERATED, "domain-"));
};

const COPIED_FILES = ["core.implementation.ts", "core.generated.ts", "case-folding.generated.ts", "runtime.ts", "tz-version.ts"];
const GEN = ["catalog", "checks", "limits", "math", "money", "payments", "shipments"].map((domain) => `${domain}.generated.ts`);
const STUBS = ["checks.implementation.ts", "math.implementation.ts", "payments.implementation.ts"];

const contract = (domain: string, body: string[]): ContractFile => ({
  name: `${domain}.contract.yaml`,
  text: [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.0.0",
    "  description: A domain of the test",
    "  intent: Gives the test a contract",
    ...body,
    "rules: none",
    "operations: none",
    "",
  ].join("\n"),
});

const definition = (name: string, type: string, deprecated = false): string[] => [
  `  ${name}:`,
  `    description: The ${name} of the test`,
  "    intent: Gives the test a definition",
  `    type: ${type}`,
  "    type-parameters: none",
  "    rules: none",
  ...(deprecated ? ["    deprecated: true"] : []),
];

const CATALOG = contract("catalog", ["uses: none", "definitions:", ...definition("sku", "string", true)]);
const BILLING = contract("billing", ["uses:", "  urn:acme:catalog: 1.0.0", "definitions:", ...definition("item", "urn:acme:catalog:definition:sku")]);

test("build writes each contract of a set, the runtime and the core, and a stub for each missing implementation file", async () => {
  const out = scratch();
  try {
    const first = buildContractSet(fixtures(), out);
    assert.deepEqual(first, { lines: [], failed: false, written: [...GEN, ...COPIED_FILES, ...STUBS].sort().map((file) => join(out, file)) });
    assert.deepEqual(readdirSync(out).sort(), [...GEN, ...COPIED_FILES, ...STUBS].sort());
    assert.deepEqual(typeErrors(out), []);
    assert.deepEqual(await lintErrors(out), []);
    assert.deepEqual(buildContractSet(fixtures(), out).written, []);
    const limits = (await import(pathToFileURL(join(out, "limits.generated.ts")).href)) as { within: (input: unknown) => boolean; halt: (input: unknown) => unknown };
    assert.equal(limits.within({ used: rt.Decimal.of("2"), most: rt.Decimal.of("3") }), true);
    assert.equal(limits.halt({ used: rt.Decimal.of("2"), most: rt.Decimal.of("3") }), undefined);
    const { implementation } = (await import(pathToFileURL(join(out, "math.implementation.ts")).href)) as { implementation: { add: () => unknown } };
    assert.throws(() => implementation.add(), { name: "Failure", operation: "urn:acme:math:operation:add", reason: "is not written yet" });
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build never writes over an implementation file that is there", () => {
  const out = scratch();
  try {
    writeFileSync(join(out, "math.implementation.ts"), "export const implementation = {};\n");
    const result = buildContractSet(fixtures(), out);
    assert.ok(!result.written.includes(join(out, "math.implementation.ts")));
    assert.equal(readFileSync(join(out, "math.implementation.ts"), "utf8"), "export const implementation = {};\n");
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build prints each problem the way check does, and writes nothing when one is an error", () => {
  const out = scratch();
  try {
    const result = buildContractSet([BILLING], out);
    assert.equal(result.failed, true);
    assert.deepEqual(result.written, []);
    assert.deepEqual(readdirSync(out), []);
    assert.ok(result.lines.length > 0 && result.lines.every((line, i) => [line.startsWith("billing.contract.yaml#") && line.includes(" error: breaks "), line.startsWith("  Must "), line.startsWith("  fix: ")][i % 3]), result.lines.join("\n"));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("build goes on after a warning, and stops on it with strict", () => {
  const out = scratch();
  try {
    const loose = buildContractSet([CATALOG, BILLING], out);
    assert.equal(loose.failed, false);
    assert.equal(loose.lines.length, 3);
    assert.match(loose.lines[0] ?? "", /^billing\.contract\.yaml#\S* warning: breaks /);
    assert.match(loose.lines[1] ?? "", /^ {2}Must \S/);
    assert.match(loose.lines[2] ?? "", /^ {2}fix: \S/);
    assert.ok(loose.written.includes(join(out, "billing.generated.ts")));
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out);
    const strict = buildContractSet([CATALOG, BILLING], out, true);
    assert.deepEqual({ failed: strict.failed, lines: strict.lines, written: strict.written }, { failed: true, lines: loose.lines, written: [] });
    assert.deepEqual(readdirSync(out), []);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the domains that a contract may not take are the names of the generated and implementation files that build ships", () => {
  const stems = COPIED_FILES.flatMap((file) => (/\.(generated|implementation)\.ts$/u.test(file) ? [file.slice(0, file.indexOf("."))] : []));
  assert.deepEqual([...new Set(stems)].sort(), [...RESERVED_DOMAINS].sort());
});
