# URN Forge Snapshots

This directory contains the golden IR snapshot of each ratcheted contract, keyed by IR section, as [decision 0003](../decisions/0003-lock-ir-sections-with-golden-snapshots.md) decides.

## Contents

- [`domain/`](domain/README.md) holds the snapshots of the models of the domain contracts.
- [`examples/`](examples/README.md) holds the snapshots of the models of the example contracts.
- [`account.ir.json`](account.ir.json) holds the locked sections of `urn:domain:identity:account`.
- [`invoice.ir.json`](invoice.ir.json) holds the locked sections of `urn:domain:billing:invoice`.
- [`shipment.ir.json`](shipment.ir.json) holds the locked sections of `urn:domain:logistics:shipment`.
- [`urnforge/`](urnforge/README.md) holds the snapshots of the `urn:domain:urnforge:*` contracts.
