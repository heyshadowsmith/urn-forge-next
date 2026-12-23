# Test Contract Set

This directory contains the valid domain contracts that the tests check as a set, and that the `build` script builds.

## Contents

- [`catalog.contract.yaml`](catalog.contract.yaml) is `urn:acme:catalog` at version 2.1.0, with the `sku-code` definition.
- [`checks.contract.yaml`](checks.contract.yaml) is `urn:acme:checks`, with a definition, a rule and an operation that share the name `total`, and the `total-check` operation.
- [`documents.contract.yaml`](documents.contract.yaml) is `urn:acme:documents`, with definitions that reach themselves through a list, a map and a generic object.
- [`limits.contract.yaml`](limits.contract.yaml) is `urn:acme:limits`, with the `within` operation on two named decimals, and the `halt` operation whose one output holds no value.
- [`math.contract.yaml`](math.contract.yaml) is `urn:acme:math`, with the `add` operation.
- [`money.contract.yaml`](money.contract.yaml) is `urn:acme:money`, with the `priced` definition and its `currency` type parameter.
- [`payments.contract.yaml`](payments.contract.yaml) is `urn:acme:payments`, with definitions, the generic `list-of` definition, a rule and an operation.
- [`shipments.contract.yaml`](shipments.contract.yaml) is `urn:acme:shipments`, with the `parcel` definition.
