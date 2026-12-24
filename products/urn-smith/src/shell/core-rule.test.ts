import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const eslint = new ESLint({ cwd: ROOT });

const refused = async (path: string, line: string): Promise<number> => {
  const [result] = await eslint.lintText(`${line}\n`, { filePath: `products/urn-smith/src/${path}` });
  assert.ok(result !== undefined && !result.messages.some(({ fatal }) => fatal), line);
  return result.messages.filter(({ message }) => message.includes("The core takes values and gives values.")).length;
};

const EFFECTS = [
  'export { readFileSync } from "node:fs";',
  'import { readFile } from "node:fs/promises";\nvoid readFile;',
  'import fs from "fs";\nvoid fs;',
  'import { spawnSync } from "node:child_process";\nvoid spawnSync;',
  'import { Worker } from "node:worker_threads";\nvoid Worker;',
  'import vm from "node:vm";\nvoid vm;',
  'import { ESLint } from "eslint";\nvoid ESLint;',
  'import { resolve } from "node:path";\nvoid resolve;',
  'import path from "node:path";\nvoid path;',
  'import { textAt } from "../shell/implementation-files.ts";\nvoid textAt;',
  'export * from "./shell/write.ts";',
  'void import("./found.ts");',
  "void import.meta.url;",
  "process.exit(1);",
  'console.log("");',
  "performance.now();",
  'void fetch("");',
  "setTimeout(() => undefined, 1);",
  "globalThis.process;",
  "Math.random();",
  "Date.now();",
  "new Date();",
  "Date();",
  "void ts.sys;",
  "ts.createCompilerHost({});",
];

const PURE = [
  'import { basename, dirname, isAbsolute, join, normalize } from "node:path";\nvoid [basename, dirname, isAbsolute, join, normalize];',
  'import ts from "typescript";\nvoid ts.createSourceFile;',
  'import { parse } from "yaml";\nvoid parse;',
  'import * as v from "valibot";\nvoid v;',
  'import { problemLines } from "../contract/problem-lines.ts";\nvoid problemLines;',
  "new Date(0);",
  "Date.UTC(2026, 0);",
  "void structuredClone(new Map());",
];

test("the core refuses each effect, also in a folder that does not exist yet", async () => {
  for (const path of ["contract/x.ts", "x.ts", "new/x.ts"]) for (const line of EFFECTS) assert.ok((await refused(path, line)) > 0, `${path}: ${line}`);
});

test("the core can use code that gives one output for each input", async () => {
  for (const line of PURE) assert.equal(await refused("contract/x.ts", line), 0, line);
});

test("the shell and the tests can have effects", async () => {
  for (const path of ["shell/x.ts", "contract/x.test.ts"]) for (const line of EFFECTS) assert.equal(await refused(path, line), 0, `${path}: ${line}`);
});
