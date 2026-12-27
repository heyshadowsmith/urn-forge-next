import { calculateSubtotal, type InvoiceManagementImplementation, type InvoiceStatus } from "./invoice-management.generated.ts";
import { Decimal } from "./runtime.ts";

const HUNDRED = Decimal.of("100");

const isDraftOrVoided = (status: InvoiceStatus): boolean => status === "draft" || status === "voided";

export const implementation: InvoiceManagementImplementation = {
  billedPastDraftCheck: ({ value: { status, "line-items": lines } }) => isDraftOrVoided(status) || lines.length > 0,
  subtotalOfLinesCheck: ({ value: { "subtotal-cents": subtotal, "line-items": lines } }) => subtotal.equals(calculateSubtotal({ "line-items": lines })),
  taxedPastDraftCheck: ({ value: { status, "tax-rate-percent": rate } }) => isDraftOrVoided(status) || rate !== undefined,
  calculateSubtotal: ({ "line-items": lines }) => lines.reduce((sum, { quantity, "unit-price-cents": price }) => sum.add(quantity.multiply(price)), Decimal.of("0")),
  calculateTotal: ({ "subtotal-cents": subtotal, "tax-rate-percent": rate }) => {
    const tax = subtotal.multiply(rate).divide(HUNDRED, 0, "half-up");
    return subtotal.add(tax);
  },
  issueInvoice: { done: (invoice) => ({ ...invoice, status: "issued" }) },
  cannotIssueInvoice: ({ status, "line-items": lines, "tax-rate-percent": rate }) => status !== "draft" || lines.length === 0 || rate === undefined,
  settleInvoice: { done: (invoice) => ({ ...invoice, status: "paid" }) },
  cannotSettleInvoice: ({ status }) => status !== "issued",
  voidInvoice: { done: (invoice) => ({ ...invoice, status: "voided" }) },
  cannotVoidInvoice: ({ status }) => status !== "draft" && status !== "issued",
};
