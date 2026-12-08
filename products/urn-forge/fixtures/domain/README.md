# Domain Fixtures

This directory contains the valid domain contracts whose parts the tests name when they check a set.

## Contents

- [`catalog.contract.yaml`](catalog.contract.yaml) is `urn:acme:catalog` at version 2.1.0, with the `sku-code` definition.
- [`checks.contract.yaml`](checks.contract.yaml) is `urn:acme:checks`, with a definition, a rule and an operation that share the name `total`, and the `total-check` operation.
- [`math.contract.yaml`](math.contract.yaml) is `urn:acme:math`, with the `add` operation.
- [`money.contract.yaml`](money.contract.yaml) is `urn:acme:money`, with the `priced` definition and its `currency` type parameter.
- [`payments.contract.yaml`](payments.contract.yaml) is `urn:acme:payments`, with definitions, the generic `list-of` definition, a rule and an operation.
- [`shipments.contract.yaml`](shipments.contract.yaml) is `urn:acme:shipments`, with the `parcel` definition.
- [`standard.contract.yaml`](standard.contract.yaml) is `urn:urn-forge:standard`, with the standard rules that the tests use and the operation that checks each one.
