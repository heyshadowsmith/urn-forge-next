# 0111: List the transitions of a lifecycle

Status: accepted

Date: 2026-12-27

PR: [#347](https://github.com/heyshadowsmith/urn-forge-next/pull/347)

## Context

Many domains have a value that changes state, such as an account that is active and later closed.
[Decision 0012](0012-give-each-operation-ordered-outputs.md) turned down a list of states and transitions, because it would add a second way to say what an operation may do.
At that time, the logic of a guard was in the contract, so a check could read it.
Since [decision 0084](0084-keep-implementation-out-of-contracts.md) that logic is in the implementation, and only the descriptions tell which state leads to which.
Since [decision 0110](0110-give-back-the-new-record-from-a-move.md) an operation that changes a state gives back the new record, so a check can compare the two states.

## Options considered

- Keeping the transitions in descriptions would leave them where no check can read them.
- A section that each contract must have would add a line that says nothing to a domain with no states.

## Decision

A contract may have a sixth section, `lifecycles`, which maps the name of each lifecycle to the lifecycle.
A lifecycle names its `subject`, its `state-property`, its `initial` and `final` states and its `transitions`.
Each transition names an operation, with the states that it can start `from` and can lead `to`.
The states are the choices of the state property, so the contract writes them only once.

The guards still pick the output of an operation, as decision 0012 says.

The `check contract` command checks each lifecycle with eight rules:

- `state-property-with-choices`, `known-state` and `subject-in-and-out` check what the lifecycle names.
- `reachable-state`, `no-transition-from-final` and `path-to-final-state` check the ways between the states.
- `one-entry-per-from-state` and `operation-in-transitions` check that the list is clear and complete.

A contract without the section gives the same model and the same generated files as before.

## Consequences

A new operation that changes a state now needs an entry in the lifecycle as well.
A description can still disagree with the list, because no check reads the words of a description.

## Code

- [`products/urn-smith/src/contract/lifecycles.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/lifecycles.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
