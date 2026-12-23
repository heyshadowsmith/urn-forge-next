# Refusal Fixtures

This directory contains a domain contract with an implementation and features that use each refusal step of [decision 0044](../../decisions/0044-grade-each-core-with-scenarios.md).

## Contents

- [`spans.features/`](spans.features/README.md) holds the feature files of the `length` and `ordered-check` operations of `urn:acme:spans`.
- [`spans.contract.yaml`](spans.contract.yaml) is `urn:acme:spans` at version 1.0.0, with a `count` definition, an `ends` definition and a `length` operation with its own `ordered` rule.
- [`spans.implementation.ts`](spans.implementation.ts) is the implementation of `urn:acme:spans`.
