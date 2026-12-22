# URN Smith Examples

This directory contains the example domain contracts that the tests of the URN Smith product build, run and compare with their model snapshots.

## Contents

- [`account-management.contract.yaml`](account-management.contract.yaml) is the example contract for `urn:acme:account-management`, the lifecycle of a user account and the strength of its password.
- [`account-management.features/`](account-management.features/README.md) holds the scenarios of each operation of the account example that is not the check of a rule.
- [`invoice-management.contract.yaml`](invoice-management.contract.yaml) is the example contract for `urn:acme:invoice-management`, the lifecycle of an invoice and the subtotal of its line items and its total with tax.
- [`invoice-management.features/`](invoice-management.features/README.md) holds the scenarios of each operation of the invoice example that is not the check of a rule.
- [`shipment-management.contract.yaml`](shipment-management.contract.yaml) is the example contract for `urn:acme:shipment-management`, the lifecycle of a shipment from manifested to delivered and the estimate of its days in transit.
- [`shipment-management.features/`](shipment-management.features/README.md) holds the scenarios of each operation of the shipment example that is not the check of a rule.
