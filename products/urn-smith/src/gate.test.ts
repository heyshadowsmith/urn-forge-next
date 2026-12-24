import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildContractSet } from "./shell/build.ts";
import { domainBuildErrors, GENERATED, sourceTypeErrors } from "./shell/gate.ts";
import { EXAMPLES } from "./shell/snapshots.ts";

const shell = fileURLToPath(new URL("shell/check-build.ts", import.meta.url));
const scratch = (): string => {
  mkdirSync(GENERATED, { recursive: true });
  return mkdtempSync(join(GENERATED, "scratch-"));
};
const check = (directory: string) => spawnSync(process.execPath, [shell, directory], { encoding: "utf8" });

test("the gate passes on the build of the examples and fails on a scratch copy with one broken type", () => {
  const real = scratch();
  const copy = scratch();
  try {
    const files = readdirSync(EXAMPLES)
      .filter((file) => file.endsWith(".contract.yaml"))
      .map((file) => ({ name: join(EXAMPLES, file), text: readFileSync(join(EXAMPLES, file), "utf8") }));
    assert.equal(buildContractSet(files, real, true).failed, false);
    const passed = check(real);
    assert.equal(passed.status, 0, passed.stdout + passed.stderr);
    cpSync(real, copy, { recursive: true });
    writeFileSync(join(copy, "broken.generated.ts"), 'import type { Invoice } from "./invoice-management.generated.ts";\n\nexport const broken: Invoice = { status: 7 };\n');
    const failed = check(copy);
    assert.equal(failed.status, 1);
    assert.match(failed.stdout, /broken\.generated\.ts\(3,\d+\): .*not assignable/);
  } finally {
    rmSync(real, { recursive: true, force: true });
    rmSync(copy, { recursive: true, force: true });
  }
});

test("the gate fails on emitted code that ESLint rejects", () => {
  const directory = scratch();
  try {
    writeFileSync(join(directory, "loose.generated.ts"), "export const loose: any = 1;\n");
    const result = check(directory);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /loose\.generated\.ts:1:\d+ /);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the source type check reads each TypeScript file in each folder, tests included", () => {
  const directory = scratch();
  try {
    mkdirSync(join(directory, "deep"));
    writeFileSync(join(directory, "deep", "wrong.test.ts"), 'export const count: number = "seven";\n');
    writeFileSync(join(directory, "right.ts"), "export const count: number = 7;\n");
    const errors = sourceTypeErrors(directory);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.match(errors[0] ?? "", /deep\/wrong\.test\.ts\(1,\d+\): .*not assignable/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the build script checks the snapshots, the generated files, the types of the source and the domain fixtures, and passes", () => {
  rmSync(join(GENERATED, "build"), { recursive: true, force: true });
  const result = spawnSync(process.execPath, [shell], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stdout, "");
  assert.ok(!readdirSync(GENERATED).includes("build"));
});

test("the domain fixtures build into code that type-checks and passes lint", async () => {
  assert.deepEqual(await domainBuildErrors(), []);
  assert.ok(readdirSync(join(GENERATED, "domain-build")).includes("math.implementation.ts"));
});
