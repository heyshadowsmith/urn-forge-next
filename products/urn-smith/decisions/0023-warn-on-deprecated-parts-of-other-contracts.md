# 0023: Warn on deprecated parts of other contracts

Status: accepted

Date: 2026-12-08

PR: [#115](https://github.com/heyshadowsmith/urn-forge-next/pull/115)

## Context

A deprecated part still works, so naming it should not fail a build.
An author still needs to know that a part they name is going away.
Tools need to tell errors from warnings in each problem.

## Options considered

- Failing on deprecated parts would break every contract that uses them at once.
- Warning on a contract's own deprecated parts would flag the contract that deprecates them.
- Ignoring deprecated would hide each part that is going away until it is removed.

## Decision

Each problem has a severity, `error` or `warning`.
A part can have `deprecated: true`.
When a contract names such a part of a different contract, the check gives a warning under `urn:urn-forge:contract-language:rule:deprecated-part`.
When the deprecated part is in the same contract, the check gives no warning.
All other problems are errors.

## Consequences

Each problem now carries a severity, error or warning.
A strict check fails on warnings, so CI can choose to block deprecated parts.
Every rule except deprecated-part is an error.

## Code

- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
