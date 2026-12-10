# URN Forge Fixtures

This directory contains the contracts that the tests of the product use as input.

## Contents

- [`domain/`](domain/README.md) holds the domain contracts that the tests load as the other contracts of a set, and that the `build` script builds.
- [`referential/`](referential/README.md) holds one contract for each referential check, and the valid contract they change.
- [`schema/`](schema/README.md) holds one contract for each keyword of the meta-schema that can reject a contract, and the valid contract they change.
