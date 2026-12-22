# Invoice Management Features

This directory contains one feature file for each operation of `urn:acme:invoice-management` that is not the check of a rule.

## Contents

- [`calculate-subtotal.feature`](calculate-subtotal.feature) runs `calculate-subtotal` on no line items and on two line items.
- [`calculate-total.feature`](calculate-total.feature) runs `calculate-total` with no tax, a tax of half a cent and a rate with a fraction.
- [`issue-invoice.feature`](issue-invoice.feature) runs `issue-invoice` on a draft with a line item and a tax rate, and on a draft that lacks one of these and an invoice that is issued already, which it refuses.
- [`settle-invoice.feature`](settle-invoice.feature) runs `settle-invoice` on an issued invoice, and on a draft, which it refuses.
- [`void-invoice.feature`](void-invoice.feature) runs `void-invoice` on a draft and an issued invoice, and on a paid invoice, which it refuses.
