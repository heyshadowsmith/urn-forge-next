import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../cli.ts", import.meta.url));
const DOCTOR = fileURLToPath(new URL("../../../../tools/doctor", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const RULE = "urn:urn-forge:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const scenarioLines = (path: string): string[] =>
  readFileSync(path, "utf8")
    .split("\n")
    .flatMap((line, index) => (line.trim().startsWith("Scenario:") ? [`${path}:${String(index + 1)}`] : []));

const withDoctor = (change: (folder: string) => void, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "doctor-"));
  try {
    cpSync(DOCTOR, folder, { recursive: true, filter: (source) => !source.endsWith(".test.ts") });
    change(folder);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("doctor has a feature file for each of its operations", () => {
  assert.deepEqual(readdirSync(join(DOCTOR, "doctor.features")).filter((file) => file.endsWith(".feature")).sort(), ["has-major.feature", "major-of.feature", "node-ok.feature", "vale-ok.feature", "vale-version-of.feature"]);
});

test("doctor's core passes each of its scenarios", () => {
  const result = run("test", DOCTOR);
  assert.equal(result.stdout, "");
  assert.equal(result.status, 0);
});

test("a doctor core that gives a wrong major number fails each scenario of major-of, and only those", () => {
  withDoctor(
    (folder) => {
      const core = join(folder, "doctor.core.ts");
      writeFileSync(core, readFileSync(core, "utf8").replace('?.[1] ?? "0"', '?.[1] ?? "1"'));
    },
    (folder) => {
      const result = run("test", folder);
      assert.equal(result.status, 1);
      const failed = result.stdout.split("\n").filter((line) => line.includes(` error ${RULE}`)).map((line) => line.split(" ")[0]);
      const lines = scenarioLines(join(folder, "doctor.features", "major-of.feature"));
      assert.deepEqual(failed, [lines[4], lines[5], lines[6]], result.stdout);
      assert.match(result.stdout, new RegExp(` error ${RULE}scenario-failed: .+\\n {2}fix: .+`, "u"));
    },
  );
});

test("a doctor core that throws fails each scenario that reaches it", () => {
  withDoctor(
    (folder) => {
      const core = join(folder, "doctor.core.ts");
      writeFileSync(core, readFileSync(core, "utf8").replace(/valeVersionOf: .*$/mu, 'valeVersionOf: () => { throw new Error("broken"); },'));
    },
    (folder) => {
      const result = run("test", folder);
      const threw = result.stdout.split("\n").filter((line) => line.includes(`${RULE}core-threw`)).length;
      assert.equal(threw, 6, result.stdout);
    },
  );
});
