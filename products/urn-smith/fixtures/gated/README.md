# Gated Fixtures

This directory contains the domain contract `urn:acme:parity` at version 1.0.0, which the tests of the mutation gate copy, build and test.

## Contents

- [`parity.contract.yaml`](parity.contract.yaml) holds a rule whose check is hand code, and a definition that uses the rule.
- [`parity.core.ts`](parity.core.ts) holds the hand-written check of the rule.
- [`parity.features/`](parity.features/README.md) holds one feature file for the check and one for the definition that uses its rule.
