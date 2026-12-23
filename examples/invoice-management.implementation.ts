import { calculateSubtotal, CentsSchema, type InvoiceManagementImplementation, type InvoiceStatus } from "./invoice-management.generated.ts";
import { Decimal, parseOrFail } from "./runtime.ts";

const HUNDRED = Decimal.of("100");

const isDraftOrVoided = (status: InvoiceStatus): boolean => status === "draft" || status === "voided";

export const implementation: InvoiceManagementImplementation = {
  billedPastDraftCheck: ({ value: { status, "line-items": lines } }) => isDraftOrVoided(status) || lines.length > 0,
  subtotalOfLinesCheck: ({ value: { "subtotal-cents": subtotal, "line-items": lines } }) => subtotal.equals(calculateSubtotal({ "line-items": lines })),
  taxedPastDraftCheck: ({ value: { status, "tax-rate-percent": rate } }) => isDraftOrVoided(status) || rate !== undefined,
  calculateSubtotal: ({ "line-items": lines }) => {
    const subtotal = lines.reduce((sum, { quantity, "unit-price-cents": price }) => sum.add(quantity.multiply(price)), Decimal.of("0"));
    return parseOrFail(CentsSchema, subtotal, "urn:acme:invoice-management:operation:calculate-subtotal");
  },
  calculateTotal: ({ "subtotal-cents": subtotal, "tax-rate-percent": rate }) => {
    const tax = subtotal.multiply(rate).divide(HUNDRED, 0, "half-up");
    return parseOrFail(CentsSchema, subtotal.add(tax), "urn:acme:invoice-management:operation:calculate-total");
  },
  cannotIssueInvoice: ({ status, "line-items": lines, "tax-rate-percent": rate }) => status !== "draft" || lines.length === 0 || rate === undefined,
  cannotSettleInvoice: ({ status }) => status !== "issued",
  cannotVoidInvoice: ({ status }) => status !== "draft" && status !== "issued",
};
