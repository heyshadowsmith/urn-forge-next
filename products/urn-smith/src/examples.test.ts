import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import type * as rt from "./contracts/runtime.ts";
import { buildContractSet } from "./shell/build.ts";
import { GENERATED, lintErrors, typeErrors } from "./shell/gate.ts";
import { EXAMPLES } from "./shell/snapshots.ts";

type Verdict = { output: string; value?: unknown };
type Parse = { "~standard": { validate: (value: unknown) => { issues?: unknown[] } } };

interface Account {
  evaluatePasswordStrength: (input: string) => rt.Decimal;
  verifyEmail: (input: unknown) => Verdict;
  recordFailedLogin: (input: unknown) => Verdict;
  suspendAccount: (input: unknown) => Verdict;
  restoreAccount: (input: unknown) => Verdict;
  deactivateAccount: (input: unknown) => Verdict;
  AccountSchema: Parse;
}

interface Invoice {
  calculateSubtotal: (input: unknown) => rt.Decimal;
  calculateTotal: (input: unknown) => rt.Decimal;
  issueInvoice: (input: unknown) => Verdict;
  settleInvoice: (input: unknown) => Verdict;
  voidInvoice: (input: unknown) => Verdict;
  InvoiceSchema: Parse;
}

interface Shipment {
  calculateEstimatedTransitDays: (input: unknown) => rt.Decimal;
  dispatchShipment: (input: unknown) => Verdict;
  startLocalDelivery: (input: unknown) => Verdict;
  confirmDelivery: (input: unknown) => Verdict;
  reportException: (input: unknown) => Verdict;
  resolveException: (input: unknown) => Verdict;
  ShipmentSchema: Parse;
}

let out = "";
let account: Account;
let invoice: Invoice;
let shipment: Shipment;
let lines: string[] = [];
let decimal: (text: string) => rt.Decimal;

before(async () => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "examples-"));
  for (const file of readdirSync(EXAMPLES).filter((name) => name.endsWith(".implementation.ts"))) cpSync(join(EXAMPLES, file), join(out, file));
  const files = readdirSync(EXAMPLES)
    .filter((file) => file.endsWith(".contract.yaml"))
    .sort()
    .map((file) => ({ name: join(EXAMPLES, file), text: readFileSync(join(EXAMPLES, file), "utf8") }));
  lines = buildContractSet(files, out, true).lines;
  account = (await import(pathToFileURL(join(out, "account-management.generated.ts")).href)) as Account;
  invoice = (await import(pathToFileURL(join(out, "invoice-management.generated.ts")).href)) as Invoice;
  shipment = (await import(pathToFileURL(join(out, "shipment-management.generated.ts")).href)) as Shipment;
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

const done = (value: Record<string, unknown>, fields: Record<string, unknown>): Verdict => ({ output: "done", value: { ...value, ...fields } });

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

test("each account transition is done from its states and refused from the others", () => {
  const pending = record({ "account-status": "pending-verification", "email-verified": false });
  const noEmail = { ...pending };
  delete noEmail["email"];
  const active = record({});
  const suspended = record({ "account-status": "suspended" });
  const deactivated = record({ "account-status": "deactivated" });
  assert.deepEqual(account.verifyEmail(pending), done(pending, { "account-status": "active", "email-verified": true }));
  assert.deepEqual(account.verifyEmail(noEmail), { output: "refused" });
  assert.deepEqual(account.verifyEmail(active), { output: "refused" });
  assert.deepEqual(account.suspendAccount(active), done(active, { "account-status": "suspended" }));
  assert.deepEqual(account.suspendAccount(suspended), { output: "refused" });
  assert.deepEqual(account.restoreAccount(suspended), done(suspended, { "account-status": "active" }));
  assert.deepEqual(account.restoreAccount(active), { output: "refused" });
  for (const from of [pending, active, suspended]) assert.deepEqual(account.deactivateAccount(from), done(from, { "account-status": "deactivated" }));
  assert.deepEqual(account.deactivateAccount(deactivated), { output: "refused" });
});

test("the fifth failed login suspends an account, and a restored account starts to count again", () => {
  const fourth = record({ "failed-login-attempts": decimal("4") });
  const suspended = record({ "account-status": "suspended", "failed-login-attempts": decimal("5") });
  assert.deepEqual(account.recordFailedLogin(record({})), done(record({}), { "failed-login-attempts": decimal("1") }));
  assert.deepEqual(account.recordFailedLogin(fourth), { output: "done", value: suspended });
  assert.deepEqual(account.recordFailedLogin(suspended), { output: "refused" });
  assert.deepEqual(account.restoreAccount(suspended), { output: "done", value: record({}) });
  assert.deepEqual(account.restoreAccount(record({ "account-status": "suspended", "email-verified": false })), { output: "refused" });
});

const line = (quantity: string, price: string): Record<string, unknown> => ({ "item-id": "5d1c3a52-7f0e-4b8a-9c1d-2e3f4a5b6c7d", description: "A line", quantity: decimal(quantity), "unit-price-cents": decimal(price) });

const bill = (fields: Record<string, unknown>): Record<string, unknown> => ({
  id: "8f2a6c1e-4b3d-4e5f-8a9b-0c1d2e3f4a5b",
  "order-id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  "customer-id": "0b7e6f1e-3c1a-4c2e-9a51-2f4d6f0a9b11",
  status: "issued",
  currency: "USD",
  "subtotal-cents": decimal("700"),
  "line-items": [line("2", "100"), line("1", "500")],
  "tax-rate-percent": decimal("8.25"),
  ...fields,
});

const billed = (fields: Record<string, unknown>): boolean => (invoice.InvoiceSchema["~standard"].validate(bill(fields)).issues ?? []).length === 0;

test("calculate-subtotal gives the sum of quantity times unit price over the line items", () => {
  assert.equal(invoice.calculateSubtotal({ "line-items": [line("2", "100"), line("1", "500")] }).toString(), "700");
  assert.equal(invoice.calculateSubtotal({ "line-items": [] }).toString(), "0");
});

test("calculate-total adds the tax, rounded half away from zero to a whole cent", () => {
  const cases: [string, string, string][] = [["1000", "8.25", "1083"], ["1900", "5.5", "2005"], ["200", "8.25", "217"], ["0", "20", "0"]];
  for (const [subtotal, rate, total] of cases) assert.equal(invoice.calculateTotal({ "subtotal-cents": decimal(subtotal), "tax-rate-percent": decimal(rate) }).toString(), total, `${subtotal} at ${rate}`);
});

test("an invoice keeps inv-01: past draft and not voided, it has a line item", () => {
  assert.equal(billed({}), true);
  assert.equal(billed({ "line-items": [], "subtotal-cents": decimal("0") }), false);
  assert.equal(billed({ status: "draft", "line-items": [], "subtotal-cents": decimal("0") }), true);
  assert.equal(billed({ status: "voided", "line-items": [], "subtotal-cents": decimal("0") }), true);
});

test("an invoice keeps inv-02: its subtotal is the sum of its line items", () => {
  assert.equal(billed({ "subtotal-cents": decimal("700") }), true);
  assert.equal(billed({ "subtotal-cents": decimal("699") }), false);
});

test("an invoice keeps inv-03: past draft and not voided, it has a tax rate", () => {
  const untaxed = (status: string): Record<string, unknown> => {
    const value = bill({ status });
    delete value["tax-rate-percent"];
    return value;
  };
  assert.equal((invoice.InvoiceSchema["~standard"].validate(untaxed("issued")).issues ?? []).length > 0, true);
  assert.equal((invoice.InvoiceSchema["~standard"].validate(untaxed("draft")).issues ?? []).length, 0);
});

test("an invoice names its customer by the account-id of the account example", () => {
  assert.equal(billed({ "customer-id": "not-a-uuid" }), false);
  assert.equal(billed({ "tax-rate-percent": decimal("101") }), false);
});

test("each invoice transition is done from its states and refused from the others", () => {
  const draft = bill({ status: "draft" });
  const empty = bill({ status: "draft", "line-items": [], "subtotal-cents": decimal("0") });
  const untaxed = bill({ status: "draft" });
  delete untaxed["tax-rate-percent"];
  assert.deepEqual(invoice.issueInvoice(draft), done(draft, { status: "issued" }));
  assert.deepEqual(invoice.issueInvoice(empty), { output: "refused" });
  assert.deepEqual(invoice.issueInvoice(untaxed), { output: "refused" });
  assert.deepEqual(invoice.issueInvoice(bill({})), { output: "refused" });
  assert.deepEqual(invoice.settleInvoice(bill({})), done(bill({}), { status: "paid" }));
  assert.deepEqual(invoice.settleInvoice(draft), { output: "refused" });
  assert.deepEqual(invoice.voidInvoice(draft), done(draft, { status: "voided" }));
  assert.deepEqual(invoice.voidInvoice(bill({})), done(bill({}), { status: "voided" }));
  assert.deepEqual(invoice.voidInvoice(bill({ status: "paid" })), { output: "refused" });
});

const parcel = (fields: Record<string, unknown>): Record<string, unknown> => ({
  id: "3e4f5a6b-7c8d-4e9f-8a0b-1c2d3e4f5a6b",
  "order-id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  "shipping-status": "in-transit",
  "weight-kg": decimal("2.5"),
  "origin-postal-code": "10001",
  "destination-postal-code": "94105",
  ...fields,
});

const without = (value: Record<string, unknown>, key: string): Record<string, unknown> => {
  const copy = { ...value };
  delete copy[key];
  return copy;
};

const shipped = (value: Record<string, unknown>): boolean => (shipment.ShipmentSchema["~standard"].validate(value).issues ?? []).length === 0;

test("calculate-estimated-transit-days gives the days of each case of the old derivation", () => {
  const cases: [string, string, string, string][] = [["10001", "94105", "2.5", "9"], ["94105", "10001", "2.5", "9"], ["10001", "12207", "2.5", "1"], ["10001", "12207", "31", "2"]];
  for (const [origin, destination, weight, days] of cases) {
    assert.equal(shipment.calculateEstimatedTransitDays({ "origin-postal-code": origin, "destination-postal-code": destination, "weight-kg": decimal(weight) }).toString(), days, `${origin} to ${destination} at ${weight}`);
  }
});

test("a shipment keeps inv-log-01: past manifested, it has a weight", () => {
  assert.equal(shipped(without(parcel({ "shipping-status": "manifested" }), "weight-kg")), true);
  assert.equal(shipped(parcel({ "shipping-status": "delivered" })), true);
  assert.equal(shipped(without(parcel({ "shipping-status": "delivered" }), "weight-kg")), false);
});

test("a shipment keeps inv-log-02 by the pattern of a postal code: five digits, never empty", () => {
  assert.equal(shipped(parcel({ "origin-postal-code": "" })), false);
  assert.equal(shipped(parcel({ "origin-postal-code": "1000" })), false);
  assert.equal(shipped(parcel({ "weight-kg": decimal("0") })), false);
  assert.equal(shipped(parcel({ "order-id": "not-a-uuid" })), false);
});

test("each shipment transition is done from its states and refused from the others", () => {
  const manifested = parcel({ "shipping-status": "manifested" });
  assert.deepEqual(shipment.dispatchShipment(manifested), done(manifested, { "shipping-status": "in-transit" }));
  assert.deepEqual(shipment.dispatchShipment(without(manifested, "weight-kg")), { output: "refused" });
  assert.deepEqual(shipment.dispatchShipment(without(manifested, "destination-postal-code")), { output: "refused" });
  assert.deepEqual(shipment.dispatchShipment(parcel({})), { output: "refused" });
  assert.deepEqual(shipment.startLocalDelivery(parcel({})), done(parcel({}), { "shipping-status": "out-for-delivery" }));
  assert.deepEqual(shipment.startLocalDelivery(manifested), { output: "refused" });
  assert.deepEqual(shipment.confirmDelivery(parcel({ "shipping-status": "out-for-delivery" })), done(parcel({ "shipping-status": "out-for-delivery" }), { "shipping-status": "delivered" }));
  assert.deepEqual(shipment.confirmDelivery(parcel({})), { output: "refused" });
  for (const status of ["in-transit", "out-for-delivery"]) assert.deepEqual(shipment.reportException(parcel({ "shipping-status": status })), done(parcel({ "shipping-status": status }), { "shipping-status": "exception" }));
  assert.deepEqual(shipment.reportException(manifested), { output: "refused" });
  assert.deepEqual(shipment.resolveException(parcel({ "shipping-status": "exception" })), done(parcel({ "shipping-status": "exception" }), { "shipping-status": "in-transit" }));
  assert.deepEqual(shipment.resolveException(parcel({})), { output: "refused" });
});
