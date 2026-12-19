# Scenario Fixtures

This directory contains a domain whose implementation and features each show one problem of the scenario check, as [decision 0044](../../decisions/0044-grade-each-core-with-scenarios.md) decides.

## Contents

- [`grading.features/`](grading.features/README.md) holds one feature file for each operation of `urn:acme:grading` except `sum`, so that the compiled body of `sum` has no scenario.
- [`grading.contract.yaml`](grading.contract.yaml) is `urn:acme:grading` at version 1.0.0, with the `count` definition and 16 operations whose `intent` names the problem that each shows.
- [`grading.implementation.ts`](grading.implementation.ts) is the implementation of `urn:acme:grading`, incorrect on purpose for `increment`, `decrement`, `square`, `cube` and `shrink`.
