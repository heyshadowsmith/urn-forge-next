# 0132: Ask for a scenario that gives each state

Status: accepted

Date: 2026-12-30

PR: [#369](https://github.com/heyshadowsmith/urn-forge-next/pull/369)

## Context

By [decision 0114](0114-try-each-state-of-a-lifecycle.md), `check coverage` asks for a scenario for each `from` state of an operation.
No command asked for a scenario that gives each state of a `to` list or of `initial`.
A contract could list a state that no operation ever gives, and verify still passed.

## Options considered

- A warning would let verify pass while the contract lists a state that nothing gives.

## Decision

`check coverage` refuses a listed state that no scenario gives, under the new rule `covered-state`.
The problem names the state and its lifecycle.
Each operation needs a scenario for each state in its own `to` lists.
The operations that make a new value share the scenarios for the states in `initial`.

The command does not check `initial` when no operation of the contract makes a new value.
It also leaves `initial` out when an operation takes several values and can make a new one.

## Consequences

A contract with a lifecycle can need more scenarios before verify passes.

## Code

- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/domains.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/domains.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
