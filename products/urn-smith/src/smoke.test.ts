import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { name } from "./index.ts";

const root = new URL("../../../", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), "utf8");

test("the product package loads", () => {
  assert.equal(name, "urn-smith");
});

test("the repository and the product package carry the same MIT license", () => {
  const license = read("LICENSE");
  assert.match(license, /^MIT License\n\nCopyright \(c\) 2026 Shadow Smith\n/u);
  assert.equal(read("products/urn-smith/LICENSE"), license);
});

test("each package.json names the MIT license", () => {
  for (const path of ["package.json", "products/urn-smith/package.json", "products/docs/package.json", "knowledge/package.json"]) {
    assert.equal((JSON.parse(read(path)) as { license?: unknown }).license, "MIT", path);
  }
});
