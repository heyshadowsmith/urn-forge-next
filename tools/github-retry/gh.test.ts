import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, beforeEach, test } from "node:test";
import * as v from "valibot";
import * as generated from "./github-retry.generated.ts";
import { GithubError, githubApi, githubJson, retryWait } from "./gh.ts";

const dir = mkdtempSync(join(tmpdir(), "gh-retry-"));
const count = join(dir, "count");
const PATH = process.env.PATH;
after(() => {
  process.env.PATH = PATH;
  rmSync(dir, { recursive: true, force: true });
});

const fake = (script: string): void => {
  writeFileSync(join(dir, "gh"), `#!/usr/bin/env node\nconst fs = require("node:fs");\nconst n = Number(fs.readFileSync(${JSON.stringify(count)}, "utf8")) + 1;\nfs.writeFileSync(${JSON.stringify(count)}, String(n));\n${script}\n`);
  chmodSync(join(dir, "gh"), 0o755);
};
const calls = (): number => Number(readFileSync(count, "utf8"));

beforeEach(() => {
  writeFileSync(count, "0");
  process.env.PATH = `${dir}:${PATH}`;
});

test("a call that works returns its output once", () => {
  fake(`process.stdout.write('{"a":1}');`);
  assert.deepEqual(githubJson(["repos/o/r"], { delayMs: 0 }), { a: 1 });
  assert.equal(calls(), 1);
});

test("an empty or server error is retried until it works", () => {
  fake(`if (n < 3) { process.stderr.write(n === 1 ? "unexpected end of JSON input" : "HTTP 502"); process.exit(1); } process.stdout.write("done");`);
  assert.equal(githubApi(["-X", "POST", "repos/o/r/issues/1/labels"], { delayMs: 0 }), "done");
  assert.equal(calls(), 3);
});

test("a call that keeps failing throws after the last attempt", () => {
  fake(`process.stderr.write("HTTP 503"); process.exit(1);`);
  assert.throws(() => githubApi(["repos/o/r"], { delayMs: 0 }), (error: unknown) => error instanceof GithubError && /after 3 attempts: HTTP 503/.test(error.message));
  assert.equal(calls(), 3);
});

test("a client error is not retried", () => {
  fake(`process.stderr.write("HTTP 422: already_exists"); process.exit(1);`);
  assert.throws(() => githubApi(["-X", "POST", "repos/o/r/labels"], { delayMs: 0 }), GithubError);
  assert.equal(calls(), 1);
});

test("a call that must not repeat runs once", () => {
  fake(`process.stderr.write("HTTP 502"); process.exit(1);`);
  assert.throws(() => githubApi(["-X", "POST", "repos/o/r/issues/1/comments"], { retry: false, delayMs: 0 }), GithubError);
  assert.equal(calls(), 1);
});

test("an error that means the work is done counts as success", () => {
  fake(`process.stderr.write("HTTP 404: Label does not exist"); process.exit(1);`);
  assert.equal(githubApi(["-X", "DELETE", "repos/o/r/issues/1/labels/x"], { ok: /HTTP 404/, delayMs: 0 }), "");
  assert.equal(calls(), 1);
});

test("each retry decision runs through the boundary built from the contract", () => {
  assert.equal(retryWait(2, 3, "HTTP 502", 1000), 2000);
  assert.equal(retryWait(3, 3, "HTTP 502", 1000), undefined);
  assert.equal(retryWait(1, 3, "HTTP 404", 1000), undefined);
  assert.throws(() => retryWait(1, 3, "HTTP 502", -1), /Must be at least 0/);
  assert.throws(() => retryWait(4, 3, "HTTP 502", 0), /The attempt must not be past the limit/);
  assert.throws(() => retryWait(1.5, 3, "HTTP 502", 0), v.ValiError);
});

test("the generated code names the function that picks the output of retry retryOutputName", () => {
  assert.equal(typeof generated.retryOutputName, "function");
  assert.equal("retryOutput" in generated, false);
});
