# URN Forge Contracts

This directory contains the two versions of the meta-schema of a capability domain contract, three example contracts that follow it, and the contracts of URN Forge itself.

## Contents

- [`capability-domain-contract.meta.v1.json`](capability-domain-contract.meta.v1.json) is the JSON Schema 2020-12 meta-schema of a capability domain contract, with the `$id` `https://urn-forge.vercel.app/schemas/capability-domain-contract.meta.v1.json`.
- [`capability-domain-contract.meta.v2.json`](capability-domain-contract.meta.v2.json) is version 2 of the meta-schema, with MECE types, and the `$id` `https://urn-forge.vercel.app/schemas/capability-domain-contract.meta.v2.json`.
  It is a copy of the file in the plans, and nothing loads it yet.
- [`account.domain-contract.yaml`](account.domain-contract.yaml) is an example contract for `urn:domain:identity:account`, an account in the Identity domain.
- [`invoice.domain-contract.yaml`](invoice.domain-contract.yaml) is an example contract for `urn:domain:billing:invoice`, an invoice in the Billing domain.
- [`shipment.domain-contract.yaml`](shipment.domain-contract.yaml) is an example contract for `urn:domain:logistics:shipment`, a shipment in the Logistics domain.
- [`urnforge/`](urnforge/README.md) holds the contracts of URN Forge itself: its parser, its ratchet and its linter.
