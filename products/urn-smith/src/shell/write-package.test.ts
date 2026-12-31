import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { GENERATED } from "./gate.ts";
import { writePackage } from "./write-package.ts";

const PRODUCT = fileURLToPath(new URL("../../", import.meta.url));
const EXAMPLE = fileURLToPath(new URL("../../../../examples/", import.meta.url));

mkdirSync(GENERATED, { recursive: true });
const FOLDER = mkdtempSync(join(GENERATED, "package-"));
const PACKAGE = join(FOLDER, "package");
writePackage(PACKAGE);
after(() => {
  rmSync(FOLDER, { recursive: true, force: true });
});

const read = (path: string): Record<string, unknown> => JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
const MANIFEST = read(join(PACKAGE, "package.json"));
const PACKED = join(PACKAGE, (MANIFEST["bin"] as Record<string, string>)["urn-smith"] ?? "");

const FOLDERS = { packed: join(FOLDER, "packed"), source: join(FOLDER, "source") };
for (const folder of Object.values(FOLDERS)) mkdirSync(folder);

const run = (file: string, cwd: string, words: string[]): { status: number | null; stdout: string; stderr: string } => {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--no-warnings", file, ...words], { cwd, encoding: "utf8" });
  return { status, stdout, stderr };
};

const same = (...words: string[]): ReturnType<typeof run> => {
  const packed = run(PACKED, FOLDERS.packed, words);
  assert.deepEqual(packed, run(join(PRODUCT, "src", "shell", "cli.ts"), FOLDERS.source, words));
  return packed;
};

test("each package that the shipped code imports is a dependency of the package", () => {
  const files = globSync("dist/**/*.js", { cwd: PACKAGE }).map((file) => readFileSync(join(PACKAGE, file), "utf8"));
  const imported = files.flatMap((text) => ts.preProcessFile(text).importedFiles.map(({ fileName }) => fileName));
  const named = new Set(imported.filter((name) => !name.startsWith(".") && !name.startsWith("node:")));
  assert.deepEqual([...named].sort(), Object.keys(MANIFEST["dependencies"] as object).sort());
});

test("the package has a version and a license, and leaves out what only the repository uses", () => {
  const { version, license, name } = read(join(PRODUCT, "package.json"));
  assert.deepEqual([MANIFEST["name"], MANIFEST["version"], MANIFEST["license"]], [name, version, license]);
  assert.deepEqual([MANIFEST["private"], MANIFEST["scripts"]], [undefined, undefined]);
});

test("the package holds no test, and no TypeScript but the files that a build copies", () => {
  const files = globSync("**/*.ts", { cwd: PACKAGE });
  assert.ok(files.length > 0);
  assert.deepEqual(files.filter((file) => file.endsWith(".test.ts") || !file.startsWith(join("dist", "contracts"))), []);
});

test("the packed command prints its version and its help", () => {
  assert.deepEqual(same("--version"), { status: 0, stdout: `${String(MANIFEST["version"])}\n`, stderr: "" });
  assert.equal(same("--help").status, 0);
  assert.equal(same("--unknown").status, 2);
});

test("the packed command writes and judges a domain as the source does", () => {
  for (const folder of Object.values(FOLDERS)) for (const name of ["account-management.contract.yaml", "account-management.implementation.ts", "account-management.features"]) cpSync(join(EXAMPLE, name), join(folder, "shop", name), { recursive: true });
  assert.equal(same("verify", "shop").status, 1);
  assert.equal(same("generate", "code", "--out", "shop", "shop").status, 0);
  const { status, stdout } = same("verify", "shop");
  assert.equal(status, 0, stdout);
  assert.match(stdout, /^passed: 1 contract, .* changes$/mu);
});
