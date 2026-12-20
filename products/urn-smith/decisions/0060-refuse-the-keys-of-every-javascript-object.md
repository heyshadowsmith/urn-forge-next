# 0060: Refuse the keys of every JavaScript object

Status: amended by 0073

Date: 2026-12-16

PR: [#214](https://github.com/heyshadowsmith/urn-forge-next/pull/214)

## Context

Each JavaScript object has the properties `constructor` and `__proto__`, and a function has `prototype`.
The runtime parsed each map with the `record` schema of Valibot.
That schema dropped the keys `constructor`, `prototype` and `__proto__` and gave no issue.
So the parsed map did not keep the data of those keys.

The checker used the `in` operator to find some names.
This operator also finds the properties that each JavaScript object has.
So a body that read `input.toString` got `guarded-read`, not `known-property`.

## Options considered

- Each map refuses the keys constructor, prototype and __proto__, so no key is silently dropped.
- The runtime keeps those keys in a map with no prototype, so data with them still parses.
- Only the checker lookups change, and the runtime keeps dropping those keys for now.

## Decision

Each map refuses the keys `constructor`, `prototype` and `__proto__`.
Each such key gives a `urn:urn-smith:core:rule:type` issue at its path, with the message `Must not use the key constructor, prototype or __proto__`.
The contract-checking contract has the value rule `free-key` on each name.
It refuses the names `constructor` and `prototype`.
The checker finds only the own properties of a value.

## Consequences

No parse drops a key of a map without an issue.
A contract can no longer name a domain, property, variant or output constructor or prototype.

## Code

- [`products/urn-smith/src/emit/domain/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/runtime.ts)
- [`products/urn-smith/src/contract/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/contract-checking.contract.yaml)
- [`products/urn-smith/src/contract/types.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/types.ts)
