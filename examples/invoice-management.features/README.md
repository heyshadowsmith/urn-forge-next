# Invoice Management Features

This directory contains one feature file for each operation of `urn:acme:invoice-management` that is not the check of a rule, and one for each rule.

## Contents

- [`billed-past-draft-check.feature`](billed-past-draft-check.feature) checks that the rule `billed-past-draft` refuses an issued invoice with no line items, and that its check accepts one with a line item, a draft and a voided invoice.
- [`calculate-subtotal.feature`](calculate-subtotal.feature) runs `calculate-subtotal` on no line items and on two line items.
- [`calculate-total.feature`](calculate-total.feature) runs `calculate-total` with no tax, a tax of half a cent, a rate with a fraction and a large subtotal.
- [`cannot-issue-invoice.feature`](cannot-issue-invoice.feature) runs `cannot-issue-invoice` on the inputs of `issue-invoice`, and expects true for each one that `issue-invoice` refuses.
- [`cannot-settle-invoice.feature`](cannot-settle-invoice.feature) runs `cannot-settle-invoice` on the inputs of `settle-invoice`, and expects true for each one that `settle-invoice` refuses.
- [`cannot-void-invoice.feature`](cannot-void-invoice.feature) runs `cannot-void-invoice` on the inputs of `void-invoice`, and expects true for each one that `void-invoice` refuses.
- [`issue-invoice.feature`](issue-invoice.feature) runs `issue-invoice` on a draft with a line item and a tax rate, and on a draft that lacks one of these and an invoice that is issued already, which it refuses.
- [`settle-invoice.feature`](settle-invoice.feature) runs `settle-invoice` on an issued invoice, and on a draft, which it refuses.
- [`subtotal-of-lines-check.feature`](subtotal-of-lines-check.feature) checks that the rule `subtotal-of-lines` refuses a subtotal that is not the sum of the line items, and that its check accepts one that is.
- [`taxed-past-draft-check.feature`](taxed-past-draft-check.feature) checks that the rule `taxed-past-draft` refuses an issued invoice with no tax rate, and that its check accepts one with a rate of 0, a draft and a voided invoice.
- [`void-invoice.feature`](void-invoice.feature) runs `void-invoice` on a draft and an issued invoice, and on a paid invoice, which it refuses.
