import assert from "node:assert/strict";
import { chmodSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { COPIED_FILES } from "../emit/typescript/plan.ts";
import { TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import { GENERATED } from "./gate.ts";

const PRODUCT = fileURLToPath(new URL("../../", import.meta.url));
const SOURCE = join(PRODUCT, "src");
const COMMAND = join("shell", "cli.js");
const ENTRIES = ["cli.ts", "mutant-worker.ts"].map((file) => join(SOURCE, "shell", file));
const DATA = [...COPIED_FILES, TIME_ZONE_FILE].map((file) => join("contracts", file));

const README = `# URN Smith

URN Smith checks TypeScript code against a contract that people and AI agents can read.
You write the contract, the code and the scenarios.
The commands write the rest, and find what is wrong.

## Install

URN Smith needs Node.js 24 or newer.
The code that it writes imports Valibot, so install both:

\`\`\`sh
npm install valibot
npm install --save-dev urn-smith
\`\`\`

## Start

This command prints one page with all that you need to start:

\`\`\`sh
npx urn-smith --help
\`\`\`

The [docs](https://urnsmith.dev) tell more.
`;

interface Manifest {
  scripts?: unknown;
  private?: unknown;
  [key: string]: unknown;
}

const manifest = (): Manifest => {
  const shipped = JSON.parse(readFileSync(join(PRODUCT, "package.json"), "utf8")) as Manifest;
  delete shipped.scripts;
  delete shipped.private;
  return { ...shipped, bin: { "urn-smith": `dist/${COMMAND}` }, files: ["dist"] };
};

const compile = (out: string): string[] => {
  const { config } = ts.readConfigFile(join(PRODUCT, "tsconfig.json"), ts.sys.readFile) as { config: { compilerOptions: object } };
  const { options } = ts.convertCompilerOptionsFromJson({ ...config.compilerOptions, noEmit: false, noEmitOnError: true, rewriteRelativeImportExtensions: true, types: ["node"], rootDir: SOURCE, outDir: out }, PRODUCT);
  const program = ts.createProgram(ENTRIES, options);
  const { diagnostics } = program.emit();
  return [...ts.getPreEmitDiagnostics(program), ...diagnostics].map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, "\n"));
};

export const writePackage = (out: string): void => {
  rmSync(out, { recursive: true, force: true });
  const built = join(out, "dist");
  mkdirSync(built, { recursive: true });
  assert.deepEqual(compile(built), []);
  for (const file of DATA) copyFileSync(join(SOURCE, file), join(built, file));
  chmodSync(join(built, COMMAND), 0o755);
  copyFileSync(join(PRODUCT, "LICENSE"), join(out, "LICENSE"));
  writeFileSync(join(out, "README.md"), README);
  writeFileSync(join(out, "package.json"), `${JSON.stringify(manifest(), null, 2)}\n`);
};

if (import.meta.main) {
  const out = join(GENERATED, "package");
  writePackage(out);
  process.stdout.write(`${out}\n`);
}
