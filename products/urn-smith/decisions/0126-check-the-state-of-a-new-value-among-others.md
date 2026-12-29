# 0126: Check the state of a new value among others

Status: accepted

Date: 2026-12-28

PR: [#364](https://github.com/heyshadowsmith/urn-forge-next/pull/364)

## Context

By [decision 0112](0112-check-each-transition-in-the-generated-function.md), which decision 0125 also amends, a generated function checks the state of the value that it gives back.
An operation that takes the subject in another way, such as in a list, was not checked, because nothing tells which value came before.
So code that added a new parcel to a list of parcels could start it in the state `sent-back`, and `verify` passed.

## Options considered

- No check would keep the gap, though the contract already says where a value starts.

## Decision

An operation that takes the subject in another way can give a value in one of these states:

- a state in `initial`.
- a state that a value in the input has.
- a state to which an entry of the operation in `transitions` leads from the state of a value in the input.

Each other state breaks `listed-transition`.
An operation of this kind with no transition also gets the `@initial` line above its code.

## Consequences

A new value in a wrong state still passes when another value in the input has that state.

## Code

- [`products/urn-smith/src/model/state-changes.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/state-changes.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
