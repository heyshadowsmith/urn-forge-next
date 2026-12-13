# Invoice Management Features

This directory contains the scenarios that each compiled body of `urn:acme:invoice-management` must pass, in one feature file for each operation.

## Contents

- [`calculate-subtotal.feature`](calculate-subtotal.feature) runs `calculate-subtotal` on no line items and on two line items.
- [`calculate-total.feature`](calculate-total.feature) runs `calculate-total` with no tax, a tax of half a cent and a rate with a fraction.
