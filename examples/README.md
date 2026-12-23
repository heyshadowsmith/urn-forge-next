# URN Smith Examples

This directory contains the example domain contracts, and their implementations, that the tests of the URN Smith product build, run and compare with their model snapshots.

## Contents

- [`account-management.contract.yaml`](account-management.contract.yaml) is the example contract for `urn:acme:account-management`, the lifecycle of a user account and the strength of its password.
- [`account-management.features/`](account-management.features/README.md) holds the scenarios of each operation and each rule of the account example.
- [`account-management.implementation.ts`](account-management.implementation.ts) is the code that an agent writes for the account example: it checks the rules and the transitions of an account, and scores a password.
- [`invoice-management.contract.yaml`](invoice-management.contract.yaml) is the example contract for `urn:acme:invoice-management`, the lifecycle of an invoice and the subtotal of its line items and its total with tax.
- [`invoice-management.features/`](invoice-management.features/README.md) holds the scenarios of each operation and each rule of the invoice example.
- [`invoice-management.implementation.ts`](invoice-management.implementation.ts) is the code that an agent writes for the invoice example: it checks the rules and the transitions of an invoice, and works out its subtotal and its total.
- [`shipment-management.contract.yaml`](shipment-management.contract.yaml) is the example contract for `urn:acme:shipment-management`, the lifecycle of a shipment from manifested to delivered and the estimate of its days in transit.
- [`shipment-management.features/`](shipment-management.features/README.md) holds the scenarios of each operation and each rule of the shipment example.
- [`shipment-management.implementation.ts`](shipment-management.implementation.ts) is the code that an agent writes for the shipment example: it checks the rule and the transitions of a shipment, and estimates its days in transit.
