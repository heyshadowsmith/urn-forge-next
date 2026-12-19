# Failure Fixtures

This directory contains a domain whose implementation fails on purpose for some inputs, and whose features say so with the step `Then the run fails`.

## Contents

- [`split.features/`](split.features/README.md) holds one feature file for each operation of `urn:acme:split`.
- [`split.contract.yaml`](split.contract.yaml) is `urn:acme:split` at version 1.0.0, with three operations: one fails for an odd amount, one adds two decimals and one swaps them.
- [`split.implementation.ts`](split.implementation.ts) is the implementation of `urn:acme:split`.
