import assert from "node:assert/strict";
import { test } from "node:test";
import { holds, rootName } from "./evaluate.ts";
import { parseExpression } from "./parse.ts";

type Row = [expression: string, record: Record<string, unknown>, result: boolean];

const check = (root: string, rows: Row[]): void => {
  for (const [source, record, result] of rows) {
    const parsed = parseExpression(source);
    if (!parsed.ok) assert.fail(`${source}: ${parsed.message}`);
    else assert.equal(holds(parsed.expression, root, record), result, `${source} on ${JSON.stringify(record, (_, value: unknown) => (typeof value === "bigint" ? `${value}n` : value))}`);
  }
};

test("the root is the last segment of the contract URN in lowerCamelCase", () => {
  assert.equal(rootName("urn:domain:billing:invoice"), "invoice");
  assert.equal(rootName("urn:domain:urnforge:repo-health"), "repoHealth");
});

test("each case that 05 spells out gives its result", () => {
  check("account", [
    ["account.email === null", {}, true],
    ["account.email !== null", {}, false],
    ["account.failedLoginAttempts === null", { "failed-login-attempts": null }, true],
    ["account.failedLoginAttempts < 5", {}, false],
    ["!(account.failedLoginAttempts < 5)", {}, false],
    ["!account.mfaEnabled", {}, false],
    ["account.mfaEnabled !== true", {}, true],
    ["!account.mfaEnabled === false", { "mfa-enabled": true }, true],
    ["account.failedLoginAttempts === 20.0", { "failed-login-attempts": 20n }, true],
  ]);
  check("shipment", [
    ["shipment.shippingStatus !== 'delivered' || shipment.weightKg > 0", { "shipping-status": "manifested" }, true],
    ["shipment.weightKg > 0 || shipment.shippingStatus !== 'delivered'", { "shipping-status": "manifested" }, false],
    ["shipment.weightKg > 0 && shipment.originPostalCode !== null", { "weight-kg": 0 }, false],
    ["shipment.weightKg > 0 && shipment.weightKg < 'heavy'", { "weight-kg": 2 }, false],
  ]);
  check("x", [
    ["x.a + x.b === 0.3", { a: 0.1, b: 0.2 }, true],
    ["x.a < x.b", { a: "\u{1F600}", b: "￿" }, false],
    ["x.a > x.b", { a: "\u{1F600}", b: "￿" }, true],
    ["x.a < x.b", { a: "ab", b: "abc" }, true],
    ["x.a <= x.b", { a: "abc", b: "abc" }, true],
  ]);
});

test("paths, sums and operators evaluate as 05 defines them", () => {
  const items = [
    { quantity: 2n, "unit-price-cents": 150n },
    { quantity: 1n, "unit-price-cents": 25n },
  ];
  check("invoice", [
    ["invoice.subtotalCents === sum(invoice.lineItems, i => i.quantity * i.unitPriceCents)", { "subtotal-cents": 325n, "line-items": items }, true],
    ["invoice.subtotalCents === sum(invoice.lineItems, i => i.quantity * i.unitPriceCents)", { "subtotal-cents": 300n, "line-items": items }, false],
    ["sum(invoice.lineItems, i => i.quantity) === 0", { "line-items": [] }, true],
    ["sum(invoice.lineItems, i => i.note) === 0", { "line-items": [{ note: "a" }] }, false],
    ["sum(invoice.lineItems, i => i.quantity) === 0", {}, false],
    ["invoice.lineItems.length > 1", { "line-items": items }, true],
    ["invoice.status.length > 1", { status: "draft" }, false],
    ["invoice.customer.name === 'Ada'", { customer: { name: "Ada" } }, true],
    ["invoice.customer.name === null", { customer: {} }, true],
    ["invoice.customer.name === null", {}, false],
    ["-invoice.total + 5 * 2 - 1 === 4", { total: 5n }, true],
    ["-invoice.status === 0", { status: "draft" }, false],
    ["invoice.status + 1 === 1", { status: "draft" }, false],
    ["invoice.paid && true", { paid: 1n }, false],
    ["true || invoice.paid", {}, true],
    ["false && invoice.paid", {}, false],
    ["other.status === null", {}, false],
    ["invoice.total", { total: 1n }, false],
    ["invoice.paid", { paid: true }, true],
    ["invoice.price + 1 === 2", { price: { units: 1n, scale: 0 } }, false],
    ["invoice.price === invoice.price", { price: { units: 1n, scale: 0 } }, true],
    ["invoice.total > 0", { total: Number.POSITIVE_INFINITY }, false],
  ]);
});
