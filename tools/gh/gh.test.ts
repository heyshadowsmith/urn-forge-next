import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, beforeEach, test } from "node:test";
import * as v from "valibot";
import { backoffMs, ErrorOutputSchema, FailureSchema, isTransient, retry, shouldRetry, stop, WaitSchema } from "./gh.gen.ts";
import { GhError, ghApi, ghJson, retryWait } from "./gh.ts";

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
  assert.deepEqual(ghJson(["repos/o/r"], { delayMs: 0 }), { a: 1 });
  assert.equal(calls(), 1);
});

test("an empty or server error is retried until it works", () => {
  fake(`if (n < 3) { process.stderr.write(n === 1 ? "unexpected end of JSON input" : "HTTP 502"); process.exit(1); } process.stdout.write("done");`);
  assert.equal(ghApi(["-X", "POST", "repos/o/r/issues/1/labels"], { delayMs: 0 }), "done");
  assert.equal(calls(), 3);
});

test("a call that keeps failing throws after the last attempt", () => {
  fake(`process.stderr.write("HTTP 503"); process.exit(1);`);
  assert.throws(() => ghApi(["repos/o/r"], { delayMs: 0 }), (error: unknown) => error instanceof GhError && /after 3 attempts: HTTP 503/.test(error.message));
  assert.equal(calls(), 3);
});

test("a client error is not retried", () => {
  fake(`process.stderr.write("HTTP 422: already_exists"); process.exit(1);`);
  assert.throws(() => ghApi(["-X", "POST", "repos/o/r/labels"], { delayMs: 0 }), GhError);
  assert.equal(calls(), 1);
});

test("a call that must not repeat runs once", () => {
  fake(`process.stderr.write("HTTP 502"); process.exit(1);`);
  assert.throws(() => ghApi(["-X", "POST", "repos/o/r/issues/1/comments"], { retry: false, delayMs: 0 }), GhError);
  assert.equal(calls(), 1);
});

test("an error that means the work is done counts as success", () => {
  fake(`process.stderr.write("HTTP 404: Label does not exist"); process.exit(1);`);
  assert.equal(ghApi(["-X", "DELETE", "repos/o/r/issues/1/labels/x"], { ok: /HTTP 404/, delayMs: 0 }), "");
  assert.equal(calls(), 1);
});

test("is-transient refuses a client error and lets every other failure pass", () => {
  const cases: [string, boolean][] = [
    ["error connecting to api.github.com", true],
    ["HTTP 502: Bad Gateway", true],
    ["", true],
    ["HTTP 404: Not Found", false],
    ["gh: Validation Failed (HTTP 422)", false],
    ["first line\nHTTP 403: Forbidden\n", false],
  ];
  for (const [stderr, output] of cases) assert.equal(isTransient(v.parse(ErrorOutputSchema, { stderr })), output, stderr);
});

test("should-retry runs a call again only below the limit and only after a transient failure", () => {
  const cases: [number, number, string, boolean][] = [
    [1, 3, "HTTP 502: Bad Gateway", true],
    [3, 3, "HTTP 502: Bad Gateway", false],
    [1, 3, "HTTP 404: Not Found", false],
    [1, 1, "timeout", false],
  ];
  for (const [attempt, attempts, stderr, output] of cases) assert.equal(shouldRetry(v.parse(FailureSchema, { attempt, attempts, stderr })), output, `${String(attempt)} of ${String(attempts)}: ${stderr}`);
});

test("backoff-ms doubles the delay after each failed call", () => {
  const cases: [number, number, string][] = [
    [1000, 1, "1000"],
    [1000, 2, "2000"],
    [1000, 3, "4000"],
    [0, 2, "0"],
  ];
  for (const [delay, attempt, output] of cases) assert.equal(backoffMs(v.parse(WaitSchema, { "delay-ms": delay, attempt })).toString(), output);
});

test("a failed call is never past the limit, and retry refuses a call at the limit", () => {
  assert.doesNotThrow(() => v.parse(FailureSchema, { attempt: 3, attempts: 3, stderr: "" }));
  assert.throws(() => v.parse(FailureSchema, { attempt: 4, attempts: 3, stderr: "" }), /The attempt must not be past the limit/);
  assert.deepEqual(retry(v.parse(FailureSchema, { attempt: 1, attempts: 3, stderr: "" })), { output: "retrying" });
  assert.deepEqual(retry(v.parse(FailureSchema, { attempt: 2, attempts: 3, stderr: "" })), { output: "retrying" });
  assert.deepEqual(retry(v.parse(FailureSchema, { attempt: 3, attempts: 3, stderr: "" })), { output: "refused" });
  assert.equal(stop(v.parse(FailureSchema, { attempt: 3, attempts: 3, stderr: "" })), undefined);
});

test("each retry decision runs through the boundary built from the contract", () => {
  assert.equal(retryWait(2, 3, "HTTP 502", 1000), 2000);
  assert.equal(retryWait(3, 3, "HTTP 502", 1000), undefined);
  assert.equal(retryWait(1, 3, "HTTP 404", 1000), undefined);
  assert.throws(() => retryWait(1, 3, "HTTP 502", -1), /Must be at least 0/);
  assert.throws(() => retryWait(4, 3, "HTTP 502", 0), /The attempt must not be past the limit/);
  assert.throws(() => retryWait(1.5, 3, "HTTP 502", 0), v.ValiError);
});
