# URN Forge Fixtures

This directory contains the contracts that the tests of the product use as input.

## Contents

- [`domain/`](domain/README.md) holds the domain contracts that the tests load as the other contracts of a set, and that the `build` script builds.
- [`edges/`](edges/README.md) holds a domain contract with one definition for each standard rule but `pattern` and `format`, which the tests of the value generator build and check.
- [`refusals/`](refusals/README.md) holds a domain contract and its features, which the tests of the scenario run copy, build, check and test.
- [`scenarios/`](scenarios/README.md) holds a domain contract, its hand-written core and its features, which the tests of the scenario check copy, build, check and test.
