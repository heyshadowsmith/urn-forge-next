import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, beforeEach, test } from "node:test";
import * as v from "valibot";
import { normalize } from "../../products/urn-forge/src/ir/normalize.ts";
import { readContract } from "../../products/urn-forge/src/load/read.ts";
import { backoffMs, isTransient, shouldRetry } from "./gh.core.ts";
import { GhAttemptSchema, GhAttemptsSchema, GhDelayMsSchema, GhStderrSchema } from "./gh.gen.ts";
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

test("the core gives the output of each case of is-transient, should-retry and backoff-ms", () => {
  const contract = normalize(readContract(new URL("../../products/urn-forge/contracts/urnforge/gh.domain-contract.yaml", import.meta.url)));
  const derivation = (name: string) => contract.derivations.find((candidate) => candidate.name === name)?.cases ?? [];
  const stderr = (value: unknown) => v.parse(GhStderrSchema, value);
  const attempt = (value: unknown) => v.parse(GhAttemptSchema, value);
  assert.equal(derivation("is-transient").length, 5);
  for (const { inputs, output } of derivation("is-transient")) assert.equal(isTransient(stderr(inputs.stderr)), output, String(inputs.stderr));
  assert.equal(derivation("should-retry").length, 4);
  for (const { inputs, output } of derivation("should-retry")) assert.equal(shouldRetry(attempt(inputs.attempt), v.parse(GhAttemptsSchema, inputs.attempts), stderr(inputs.stderr)), output, String(inputs.stderr));
  assert.equal(derivation("backoff-ms").length, 4);
  for (const { inputs, output } of derivation("backoff-ms")) assert.equal(backoffMs(v.parse(GhDelayMsSchema, inputs["delay-ms"]), attempt(inputs.attempt)), output);
});

test("each retry decision runs through the boundary built from the contract", () => {
  assert.equal(retryWait(2, 3, "HTTP 502", 1000), 2000);
  assert.equal(retryWait(3, 3, "HTTP 502", 1000), undefined);
  assert.equal(retryWait(1, 3, "HTTP 404", 1000), undefined);
  assert.throws(() => retryWait(1, 3, "HTTP 502", -1), /urn:domain:urnforge:gh:shape:delay-ms/);
  assert.throws(() => retryWait(4, 3, "HTTP 502", 0), /inv-gh-01/);
});
