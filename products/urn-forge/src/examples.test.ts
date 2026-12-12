import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import type * as rt from "./emit/domain/runtime.ts";
import { buildDomain } from "./emit/domain/build.ts";
import { GENERATED, lintErrors, typeErrors } from "./gate.ts";
import { EXAMPLES } from "./model/snapshots.ts";

type Verdict = { output: string };
type Parse = { "~standard": { validate: (value: unknown) => { issues?: unknown[] } } };

interface Account {
  evaluatePasswordStrength: (input: string) => rt.Decimal;
  verifyEmail: (input: unknown) => Verdict;
  suspendAccount: (input: unknown) => Verdict;
  restoreAccount: (input: unknown) => Verdict;
  deactivateAccount: (input: unknown) => Verdict;
  AccountSchema: Parse;
}

let out = "";
let account: Account;
let lines: string[] = [];
let decimal: (text: string) => rt.Decimal;

before(async () => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "examples-"));
  const files = readdirSync(EXAMPLES)
    .filter((file) => file.endsWith(".contract.yaml"))
    .sort()
    .map((file) => ({ name: join(EXAMPLES, file), text: readFileSync(join(EXAMPLES, file), "utf8") }));
  lines = buildDomain(files, out, true).lines;
  account = (await import(pathToFileURL(join(out, "account-management.gen.ts")).href)) as Account;
  const runtime = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof rt;
  decimal = (text) => runtime.Decimal.of(text);
});

after(() => rmSync(out, { recursive: true, force: true }));

const record = (fields: Record<string, unknown>): Record<string, unknown> => ({
  id: "0b7e6f1e-3c1a-4c2e-9a51-2f4d6f0a9b11",
  email: "ada@example.com",
  "account-status": "active",
  "email-verified": true,
  "mfa-enabled": false,
  "failed-login-attempts": decimal("0"),
  ...fields,
});

const valid = (fields: Record<string, unknown>): boolean => (account.AccountSchema["~standard"].validate(record(fields)).issues ?? []).length === 0;

test("the examples build with --strict and no problems, and their code passes the type check and the linter", async () => {
  assert.deepEqual(lines, []);
  assert.deepEqual(typeErrors(out), []);
  assert.deepEqual(await lintErrors(out), []);
});

test("evaluate-password-strength gives the score of each case of the old derivation", () => {
  const cases: [string, string][] = [["", "0"], ["abc", "22"], ["Abc123!x", "72"], ["correct horse battery staple", "100"], ["aé", "28"], ["😀", "14"]];
  for (const [password, score] of cases) assert.equal(account.evaluatePasswordStrength(password).toString(), score, password);
});

test("an account keeps inv-id-01: an active account has fewer than 5 failed login attempts", () => {
  assert.equal(valid({ "failed-login-attempts": decimal("4") }), true);
  assert.equal(valid({ "failed-login-attempts": decimal("5") }), false);
  assert.equal(valid({ "account-status": "suspended", "failed-login-attempts": decimal("9") }), true);
});

test("an account keeps inv-id-02: an active account has a verified email address", () => {
  assert.equal(valid({ "email-verified": true }), true);
  assert.equal(valid({ "email-verified": false }), false);
  assert.equal(valid({ "account-status": "pending-verification", "email-verified": false }), true);
});

test("an account has a UUID id and an email address, and the email is optional", () => {
  assert.equal(valid({ id: "not-a-uuid" }), false);
  assert.equal(valid({ email: "not an email" }), false);
  const rest = record({ "account-status": "pending-verification", "email-verified": false });
  delete rest["email"];
  assert.equal((account.AccountSchema["~standard"].validate(rest).issues ?? []).length, 0);
});

test("each transition is done from its states and refused from the others", () => {
  const pending = record({ "account-status": "pending-verification", "email-verified": false });
  const noEmail = { ...pending };
  delete noEmail["email"];
  const active = record({});
  const suspended = record({ "account-status": "suspended" });
  const deactivated = record({ "account-status": "deactivated" });
  assert.deepEqual(account.verifyEmail(pending), { output: "done" });
  assert.deepEqual(account.verifyEmail(noEmail), { output: "refused" });
  assert.deepEqual(account.verifyEmail(active), { output: "refused" });
  assert.deepEqual(account.suspendAccount(active), { output: "done" });
  assert.deepEqual(account.suspendAccount(suspended), { output: "refused" });
  assert.deepEqual(account.restoreAccount(suspended), { output: "done" });
  assert.deepEqual(account.restoreAccount(active), { output: "refused" });
  for (const from of [pending, active, suspended]) assert.deepEqual(account.deactivateAccount(from), { output: "done" });
  assert.deepEqual(account.deactivateAccount(deactivated), { output: "refused" });
});
