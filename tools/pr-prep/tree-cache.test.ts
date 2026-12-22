import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { cacheKey, readCache, writeCache } from "./tree-cache.ts";

test("the cache key changes with the tree, the Node.js major version and the scripts", () => {
  const key = cacheKey("abc", "v24.21.0", ["test", "lint:prose"]);
  assert.equal(key, cacheKey("abc", "v24.1.0", ["test", "lint:prose"]));
  assert.notEqual(key, cacheKey("abd", "v24.21.0", ["test", "lint:prose"]));
  assert.notEqual(key, cacheKey("abc", "v26.0.0", ["test", "lint:prose"]));
  assert.notEqual(key, cacheKey("abc", "v24.21.0", ["test"]));
});

test("only a tree that passed every check is cached", () => {
  const dir = join(mkdtempSync(join(tmpdir(), "tree-cache-")), "cache");
  writeCache(dir, "bad", [{ check: "test", ok: false, output: "boom" }]);
  assert.equal(readCache(dir, "bad"), undefined);
  writeCache(dir, "good", [{ check: "test", ok: true, output: "long output" }]);
  assert.deepEqual(readCache(dir, "good"), [{ check: "test", ok: true, output: "" }]);
  assert.equal(readCache(dir, "missing"), undefined);
});

test("the coverage of a tree lives in the cache folder under the tree ID", async () => {
  const { coverageFile } = await import("./tree-cache.ts");
  assert.equal(coverageFile("/repo/.git/pr-prep-cache", "abc"), "/repo/.git/pr-prep-cache/abc.lcov.info");
});

test("a test script that runs node --test gets the coverage flags right after --test, and the same files", async () => {
  const { withCoverage } = await import("./tree-cache.ts");
  assert.equal(
    withCoverage("node --test 'tools/**/*.test.ts' 'products/**/*.test.ts'", "/c/abc.lcov.info"),
    "node --test --experimental-test-coverage '--test-coverage-exclude=**/node_modules/**' --test-reporter=dot --test-reporter-destination=stdout --test-reporter=lcov '--test-reporter-destination=/c/abc.lcov.info' 'tools/**/*.test.ts' 'products/**/*.test.ts'",
  );
});

test("a test script of another shape gets no coverage", async () => {
  const { withCoverage } = await import("./tree-cache.ts");
  assert.equal(withCoverage("vitest run", "/c/abc.lcov.info"), undefined);
  assert.equal(withCoverage("node --testing", "/c/abc.lcov.info"), undefined);
});
