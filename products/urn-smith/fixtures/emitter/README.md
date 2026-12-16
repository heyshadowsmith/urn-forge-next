# Emitter Fixtures

This directory contains the domain contracts and the hand-written core that the emitter tests read, and that the generated suite builds and checks.

## Contents

- [`billing.contract.yaml`](billing.contract.yaml) is `urn:acme:billing` at version 1.2.0, with narrowings, a generic box, a recursive tree, a map, unions and an enum.
- [`money.contract.yaml`](money.contract.yaml) is `urn:acme:money` at version 1.2.0, with the `amount` and `price` definitions that `urn:acme:billing` uses.
- [`orders.contract.yaml`](orders.contract.yaml) is `urn:acme:orders` at version 1.0.0, with one operation or definition for each case that the emitter must compile correctly.
- [`orders.core.ts`](orders.core.ts) is the hand-written core of `urn:acme:orders`, for the guarded `classify` operation and the `settle` operation.
