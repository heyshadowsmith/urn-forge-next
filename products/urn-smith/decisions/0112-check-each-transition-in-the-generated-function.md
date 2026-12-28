# 0112: Check each transition in the generated function

Status: amended by 0125

Date: 2026-12-27

PR: [#348](https://github.com/heyshadowsmith/urn-forge-next/pull/348)

## Context

Since [decision 0111](0111-list-the-transitions-of-a-lifecycle.md) a contract can list the states of a value and the operations that change them.
Only `check contract` reads that list, so an implementation can still suspend a closed account.
A scenario stub leaves the input of an operation with two or more outputs empty, because only the implementation knows which input gives each output.

## Options considered

- A check in test scenarios alone would leave an app able to make a change that no scenario tries.
- A check in each implementation would let an agent forget it in one operation.

## Decision

A generated function that gives the subject of a lifecycle back checks its state before it returns the value:

- An operation that takes the subject may only make a change that one of its entries in `transitions` lists.
- An operation that takes the subject and has no entry keeps the state.
- An operation that makes a new value gives an `initial` state.

An operation that takes the subject in another way, such as in a list, is not checked, because nothing tells which value came before.
The `Failure` breaks the new rule `listed-transition`, and its fix names the function of the implementation to change.

The scenario stub of an operation with a transition has one scenario for each `from` state, with a generated input in that state.

## Consequences

Each call of such an operation now costs one more comparison.
An app that relied on an unlisted change of state now gets a Failure in place of a value.

## Code

- [`products/urn-smith/src/model/state-changes.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/state-changes.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
