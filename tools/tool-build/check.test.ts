import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CLI, toolBuildErrors, toolFolders, toolTypeErrors } from "./check.ts";

const MATH = fileURLToPath(new URL("../../products/urn-smith/fixtures/test-contract-set/math.contract.yaml", import.meta.url));
const scratch = (): string => mkdtempSync(join(tmpdir(), "tool-build-"));
const buildInto = (tool: string): void => {
  for (const kind of ["implementation-stub", "code"]) {
    const built = spawnSync(process.execPath, [CLI, "generate", kind, "--out", tool, tool], { encoding: "utf8" });
    assert.equal(built.status, 0, built.stdout);
  }
};

test("a tool built by the public commands passes, and the check names each file that differs or is missing", () => {
  const tool = scratch();
  try {
    cpSync(MATH, join(tool, "math.contract.yaml"));
    buildInto(tool);
    assert.deepEqual(toolBuildErrors([tool]), []);
    writeFileSync(join(tool, "math.implementation.ts"), `${readFileSync(join(tool, "math.implementation.ts"), "utf8")}\n`);
    assert.deepEqual(toolBuildErrors([tool]), []);
    writeFileSync(join(tool, "math.generated.ts"), "export {};\n");
    rmSync(join(tool, "runtime.ts"));
    assert.deepEqual(toolBuildErrors([tool]), [`${join(tool, "math.generated.ts")} differs from what URN Smith writes`, `${join(tool, "runtime.ts")} is missing`]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the check names a generated file URN Smith no longer writes, and a hand file that is missing", () => {
  const tool = scratch();
  try {
    cpSync(MATH, join(tool, "math.contract.yaml"));
    buildInto(tool);
    writeFileSync(join(tool, "old.generated.ts"), "export {};\n");
    rmSync(join(tool, "math.implementation.ts"));
    assert.deepEqual(toolBuildErrors([tool]), [`${join(tool, "math.implementation.ts")} is missing`, `${join(tool, "old.generated.ts")} is not written by URN Smith`]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the check leaves the tool folder as it was", () => {
  const tool = scratch();
  try {
    cpSync(MATH, join(tool, "math.contract.yaml"));
    toolBuildErrors([tool]);
    assert.deepEqual(spawnSync("ls", [tool], { encoding: "utf8" }).stdout, "math.contract.yaml\n");
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the check type-checks the hand file of the tool with the files that URN Smith writes", () => {
  const tool = scratch();
  try {
    cpSync(MATH, join(tool, "math.contract.yaml"));
    buildInto(tool);
    writeFileSync(join(tool, "math.implementation.ts"), "export const implementation = {};\n");
    const errors = toolBuildErrors([tool]);
    assert.ok(errors.length > 0 && errors.every((line) => line.startsWith(join(tool, ""))), errors.join("\n"));
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the check prints what URN Smith wrote to stderr when it fails with nothing on stdout", () => {
  const tool = scratch();
  try {
    const crash = join(tool, "crash.ts");
    writeFileSync(crash, 'process.stderr.write("it broke\\n");\nprocess.exit(2);\n');
    assert.deepEqual(toolBuildErrors([tool], crash), [`${tool}: URN Smith failed: it broke`]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the check names each type error in what URN Smith writes", () => {
  const tool = scratch();
  try {
    const fake = join(tool, "fake.ts");
    writeFileSync(fake, 'import { writeFileSync } from "node:fs";\nif (process.argv.includes("check")) process.exit(0);\nconst out = process.argv[process.argv.indexOf("--out") + 1];\nwriteFileSync(`${out}/bad.generated.ts`, "export const n: number = \\"text\\";\\n");\nprocess.stdout.write(`wrote ${out}/bad.generated.ts\\n`);\n');
    writeFileSync(join(tool, "bad.generated.ts"), 'export const n: number = "text";\n');
    const errors = toolBuildErrors([tool], fake);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.ok((errors[0] ?? "").startsWith(`${join(tool, "bad.generated.ts")}(1,14): Type 'string' is not assignable to type 'number'.`), errors[0]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("the check prints each problem of a tool contract the way check contract does", () => {
  const tool = scratch();
  try {
    writeFileSync(join(tool, "billing.contract.yaml"), ["contract:", "  namespace: acme", "  domain: billing", "  version: 1.0.0", "  description: A domain of the test", "  intent: Gives the test a contract", "uses:", "  urn:acme:catalog: 1.0.0", "definitions: none", "rules: none", "operations: none", ""].join("\n"));
    const errors = toolBuildErrors([tool]);
    assert.deepEqual(errors, [
      `${join(tool, "billing.contract.yaml")}:8#/uses/urn:acme:catalog error: breaks urn:urn-smith:contract-checking:rule:named-contract`,
      "  Must be another contract whose parts this contract names",
      "  found: urn:acme:catalog",
      "  fix: Remove urn:acme:catalog from uses",
    ]);
  } finally {
    rmSync(tool, { recursive: true, force: true });
  }
});

test("each folder with a domain contract is a tool, and no other folder is", () => {
  const root = scratch();
  try {
    for (const name of ["b", "a", "plain"]) mkdirSync(join(root, name));
    writeFileSync(join(root, "a", "a.contract.yaml"), "");
    writeFileSync(join(root, "b", "b.contract.yaml"), "");
    writeFileSync(join(root, "plain", "plain.ts"), "");
    writeFileSync(join(root, "top.contract.yaml"), "");
    assert.deepEqual(toolFolders(root), [join(root, "a"), join(root, "b")]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the type check names each type error in each TypeScript file under the tools folder, in tools with no contract too", () => {
  const root = scratch();
  try {
    mkdirSync(join(root, "plain"));
    writeFileSync(join(root, "package.json"), '{ "type": "module" }\n');
    writeFileSync(join(root, "plain", "good.ts"), "export const n: number = 1;\n");
    writeFileSync(join(root, "plain", "bad.ts"), 'export const n: number = "text";\n');
    const errors = toolTypeErrors(root);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.ok((errors[0] ?? "").startsWith(`${join(root, "plain", "bad.ts")}(1,14): Type 'string' is not assignable to type 'number'.`), errors[0]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("each TypeScript file of the tools passes the strict type check", () => {
  assert.deepEqual(toolTypeErrors(), []);
});

test("every tool of the repository matches what the public build command writes", () => {
  assert.deepEqual(toolFolders(), [fileURLToPath(new URL("../clause-check", import.meta.url)), fileURLToPath(new URL("../docs-check", import.meta.url)), fileURLToPath(new URL("../doctor", import.meta.url)), fileURLToPath(new URL("../eslint-plugin-no-comments", import.meta.url)), fileURLToPath(new URL("../github-retry", import.meta.url)), fileURLToPath(new URL("../pr-prep", import.meta.url)), fileURLToPath(new URL("../pr-summary", import.meta.url)), fileURLToPath(new URL("../risk-scan", import.meta.url)), fileURLToPath(new URL("../tool-build", import.meta.url)), fileURLToPath(new URL("../why-ledger", import.meta.url))]);
  assert.deepEqual(toolBuildErrors(toolFolders()), []);
});

test("each tool contract lives in the urn-smith-tools namespace, apart from the product's own contracts", () => {
  for (const folder of toolFolders()) {
    for (const file of readdirSync(folder).filter((name) => name.endsWith(".contract.yaml"))) {
      const namespace = /^ {2}namespace: (\S+)$/mu.exec(readFileSync(join(folder, file), "utf8"))?.[1];
      assert.equal(namespace, "urn-smith-tools", `${folder}/${file}`);
    }
  }
});
