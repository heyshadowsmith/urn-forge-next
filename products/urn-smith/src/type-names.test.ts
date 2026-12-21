import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL(".", import.meta.url));

const sources = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(folder, entry.name)) : entry.name.endsWith(".ts") && !entry.name.endsWith(".generated.ts") ? [join(folder, entry.name)] : [],
  );

const declarations = (name: string): string[] =>
  sources(SRC).filter((file) => new RegExp(`^(export )?(type|interface) ${name}\\b`, "mu").test(readFileSync(file, "utf8"))).map((file) => relative(SRC, file));

test("no local type takes a bare name that another file also declares", () => {
  for (const name of ["Kind", "Type", "Read", "Loaded", "Module"]) assert.deepEqual(declarations(name), [], name);
});

test("one file declares the module type that each loaded generated file has", () => {
  assert.deepEqual(declarations("GeneratedModule"), ["scenarios/sandbox.ts"]);
});
