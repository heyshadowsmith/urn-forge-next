# Refusal Fixtures

This directory contains a domain contract with features that use each refusal step of [decision 0044](../../decisions/0044-grade-each-core-with-scenarios.md).

## Contents

- [`spans.features/`](spans.features/README.md) holds the feature file of the `length` operation of `urn:acme:spans`.
- [`spans.contract.yaml`](spans.contract.yaml) is `urn:acme:spans` at version 1.0.0, with a `count` definition, an `ends` definition and a `length` operation with its own `ordered` rule.
