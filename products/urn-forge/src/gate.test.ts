import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildAll, domainBuildErrors, driftErrors, GENERATED, TOOLS, toolDriftErrors } from "./gate.ts";

const shell = fileURLToPath(new URL("check-build.ts", import.meta.url));
const scratch = (): string => {
  mkdirSync(GENERATED, { recursive: true });
  return mkdtempSync(join(GENERATED, "scratch-"));
};
const cli = fileURLToPath(new URL("cli.ts", import.meta.url));
const MATH = fileURLToPath(new URL("../fixtures/domain/math.contract.yaml", import.meta.url));
const check = (directory: string) => spawnSync(process.execPath, [shell, directory], { encoding: "utf8" });

test("the gate passes on the real build output and fails on a scratch copy with one broken type", () => {
  const real = scratch();
  const copy = scratch();
  try {
    assert.deepEqual(buildAll(real), []);
    assert.deepEqual(readdirSync(real).filter((file) => file.endsWith(".gen.ts")).sort(), [
      "account.core.gen.ts",
      "account.gen.ts",
      "commit-rules.core.gen.ts",
      "commit-rules.gen.ts",
      "doctor.core.gen.ts",
      "doctor.gen.ts",
      "gh.core.gen.ts",
      "gh.gen.ts",
      "invoice.core.gen.ts",
      "invoice.gen.ts",
      "linter.core.gen.ts",
      "linter.gen.ts",
      "parser.core.gen.ts",
      "parser.gen.ts",
      "pr-request.core.gen.ts",
      "pr-request.gen.ts",
      "ratchet.core.gen.ts",
      "ratchet.gen.ts",
      "shipment.core.gen.ts",
      "shipment.gen.ts",
      "why-guard.core.gen.ts",
      "why-guard.gen.ts",
    ]);
    const passed = check(real);
    assert.equal(passed.status, 0, passed.stdout + passed.stderr);
    cpSync(real, copy, { recursive: true });
    writeFileSync(join(copy, "broken.gen.ts"), 'import type { Invoice } from "./invoice.gen.ts";\n\nexport const broken: Invoice = { status: 7 };\n');
    const failed = check(copy);
    assert.equal(failed.status, 1);
    assert.match(failed.stdout, /broken\.gen\.ts\(3,\d+\): .*not assignable/);
  } finally {
    rmSync(real, { recursive: true, force: true });
    rmSync(copy, { recursive: true, force: true });
  }
});

test("the gate fails on emitted code that ESLint rejects", () => {
  const directory = scratch();
  try {
    writeFileSync(join(directory, "loose.gen.ts"), "export const loose: any = 1;\n");
    const result = check(directory);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /loose\.gen\.ts:1:\d+ /);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the build script builds every ratcheted contract into the generated folder and passes", () => {
  const result = spawnSync(process.execPath, [shell], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stdout, "");
  assert.ok(readdirSync(join(GENERATED, "build")).includes("parser.core.ts"));
});

test("the committed generated files of each self-hosted contract match a fresh build", () => {
  assert.deepEqual(driftErrors(), []);
  const copy = scratch();
  try {
    writeFileSync(join(copy, "parser.gen.ts"), "edited by hand\n");
    assert.deepEqual(driftErrors({ "urnforge/parser": copy }), [`${join(copy, "parser.gen.ts")} differs from what the build writes`, `${join(copy, "parser.core.gen.ts")} differs from what the build writes`]);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

test("the domain fixtures build into code that type-checks and passes lint", async () => {
  assert.deepEqual(await domainBuildErrors(), []);
  assert.ok(readdirSync(join(GENERATED, "domain-build")).includes("math.core.ts"));
});

test("a tool built by the public build command passes the tool check, which names each built file that differs", () => {
  const tool = scratch();
  try {
    cpSync(MATH, join(tool, "math.contract.yaml"));
    const built = spawnSync(process.execPath, [cli, "build", "--strict", "--out", tool, tool], { encoding: "utf8" });
    assert.equal(built.status, 0, built.stdout);
    assert.deepEqual(toolDriftErrors([tool]), []);
    writeFileSync(join(tool, "math.core.ts"), "export const core = {};\n");
    assert.deepEqual(toolDriftErrors([tool]), []);
    writeFileSync(join(tool, "math.gen.ts"), "export {};\n");
    rmSync(join(tool, "runtime.ts"));
    assert.deepEqual(toolDriftErrors([tool]), [`${join(tool, "math.gen.ts")} differs from what the build writes`, `${join(tool, "runtime.ts")} differs from what the build writes`]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the tool check names a generated file the build no longer writes, and a hand file that is missing", () => {
  const tool = scratch();
  try {
    cpSync(MATH, join(tool, "math.contract.yaml"));
    const built = spawnSync(process.execPath, [cli, "build", "--strict", "--out", tool, tool], { encoding: "utf8" });
    assert.equal(built.status, 0, built.stdout);
    writeFileSync(join(tool, "old.gen.ts"), "export {};\n");
    rmSync(join(tool, "math.core.ts"));
    assert.deepEqual(toolDriftErrors([tool]), [`${join(tool, "math.core.ts")} is missing`, `${join(tool, "old.gen.ts")} is not written by the build`]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the tool check prints what the build command wrote to stderr when it fails with nothing on stdout", () => {
  const tool = scratch();
  try {
    const crash = join(tool, "crash.ts");
    writeFileSync(crash, 'process.stderr.write("it broke\\n");\nprocess.exit(2);\n');
    assert.deepEqual(toolDriftErrors([tool], crash), [`${tool}: the build command failed: it broke`]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the tool check names each type error in what the build command writes", () => {
  const tool = scratch();
  try {
    const fake = join(tool, "fake.ts");
    writeFileSync(fake, 'import { writeFileSync } from "node:fs";\nconst out = process.argv[process.argv.indexOf("--out") + 1];\nwriteFileSync(`${out}/bad.gen.ts`, "export const n: number = \\"text\\";\\n");\n');
    writeFileSync(join(tool, "bad.gen.ts"), 'export const n: number = "text";\n');
    const errors = toolDriftErrors([tool], fake);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.ok((errors[0] ?? "").startsWith(`${join(tool, "bad.gen.ts")}(1,14): Type 'string' is not assignable to type 'number'.`), errors[0]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the tool check prints each problem of a tool contract the way the build command does", () => {
  const tool = scratch();
  try {
    writeFileSync(join(tool, "billing.contract.yaml"), ["contract:", "  namespace: acme", "  domain: billing", "  version: 1.0.0", "  description: A domain of the test", "  intent: Gives the test a contract", "  compatibility:", "    callers: refuse-unknown", "uses:", "  urn:acme:catalog: 1.0.0", "definitions: none", "rules: none", "operations: none", ""].join("\n"));
    const errors = toolDriftErrors([tool]);
    assert.ok(errors.length > 0 && errors.every((line) => line.startsWith(`${join(tool, "billing.contract.yaml")}#`)), errors.join("\n"));
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("every tool in the list matches what the public build command writes", () => {
  assert.deepEqual(TOOLS, [fileURLToPath(new URL("../../../tools/gh/", import.meta.url))]);
  assert.deepEqual(toolDriftErrors(), []);
});
