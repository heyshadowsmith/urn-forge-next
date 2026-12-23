# 0017: Ship one core contract in each set

Status: amended by 0084

Date: 2026-12-08

PR: [#107](https://github.com/heyshadowsmith/urn-forge-next/pull/107)

## Context

Most contracts name core parts, so each set had to hold the core file.
The core and standard drafts used each other, which the check refuses as a cycle.
This settles the consequence of [0016](0016-check-contracts-as-one-given-set.md) that a set must hold the core file.

## Options considered

- Leaving core out of the set would make each caller find and give its file.
- Letting a set give its own core would let one URN mean two contracts.
- Separate core and standard contracts would use each other, which the check refuses.
- Version 1.0.0 would promise a stable core before the check reads bodies.
- Bare operation names in bodies would make bodies the one place without full URNs.
- A file in the contracts folder would sit apart from the check that loads it.

## Decision

URN Forge ships one core contract, `urn:urn-forge:core`, at version 0.1.0, in the same directory as the check that loads it.
It holds the operations that each body is built from, the standard rules, and the definitions that they use.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the core contract holds the standard rules, their checks and the operations that the pure subset cannot state.
Each standard rule is `urn:urn-forge:core:rule:<name>`, and an operation of the core contract checks it.
A body names each operation that it calls by its URN.

Each set that the check gets holds the core contract.
When a given file of a set is also `urn:urn-forge:core`, the check refuses it under `urn:urn-forge:contract-language:rule:one-file-per-contract`.
A contract that names a part of the core contract pins its version in `uses`, as for each other contract.

## Consequences

A contract that pinned the standard contract must pin the core and rename its rule uses.
Tools that read problem URNs must read the core rule prefix in place of the standard one.
Each check reads and checks the core contract, which adds its time to each run.
A change to the core contract is a new version that each contract must pin again.
The bodies of the core contract are not checked until the check reads bodies.

## Code

- [`src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
