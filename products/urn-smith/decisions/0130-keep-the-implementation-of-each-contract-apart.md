# 0130: Keep the implementation of each contract apart

Status: accepted

Date: 2026-12-29

PR: [#367](https://github.com/heyshadowsmith/urn-forge-next/pull/367)

## Context

By [decision 0061](0061-write-each-core-in-a-pure-subset-of-typescript.md) an implementation can import a relative module, and the checks read that module too.
In a trial app, one implementation imported a function from the implementation of another contract.
`challenge scenarios` then changed that function, and ran only the scenarios of the contract that borrows it.
Those scenarios never describe the function, so the command reported changes that nothing could notice.

## Options considered

- Skipping the imported file in the mutation gate would hide code that no scenario of its contract tests.

## Decision

`check purity` refuses an import of a `<domain>.implementation.ts` file of another contract, in the implementation and in each module that it imports.
The problem breaks the rule `pure-implementation`.
A shared function becomes an operation of its contract, and other code imports it from `<domain>.generated.ts`.

An `import type` stays allowed, because it gives no code.
A helper module that is no implementation also stays allowed.

## Consequences

Sharing a small helper of another contract now takes an operation with its own scenarios.

## Code

- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/scenarios/impure.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/impure.ts)
