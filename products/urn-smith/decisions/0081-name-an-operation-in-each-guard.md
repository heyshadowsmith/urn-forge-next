# 0081: Name an operation in each guard

Status: amended by 0084

Date: 2026-12-22

PR: [#295](https://github.com/heyshadowsmith/urn-forge-next/pull/295)

## Context

[Decision 0012](0012-give-each-operation-ordered-outputs.md) lets the guard of an output hold a body, which decides if the output applies.
Thus, a guard holds implementation, in the expression language of URN Smith.
The agent will write each implementation, so contracts lose theirs, and guards are the first part to change.
Logic that a guard spells out also has no name and no scenario of its own.

## Options considered

- A guard that names a yes-or-no operation, so the contract still shows what decides each answer.
- An implementation that picks its own output, so the contract no longer shows what decides an answer.
- Guards that keep their logic, so the expression language stays only for them.

## Decision

The guard of an output is `always`, `otherwise` or the URN of an operation.
That operation takes the same input as the operation of the output, and its only output is a boolean.
The rule `condition-fits-operation` refuses each other operation.
The generated code calls these operations in order, and gives the first output whose operation gives true.

The rule `covered-condition` asks for a scenario that expects true and one that expects false for each such operation.
The `build` command writes a stub with the two scenarios.

An operation that a guard names can have a body while the contract language has bodies.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the implementation computes each operation that a guard names.
When the implementation computes it, only `test` runs it, and `build` and `check` do not.

## Consequences

A contract with logic in a guard now fails check until that logic moves to an operation of its own.
Each condition has a name and a description, so a person can review it without reading logic.
A contract gains one small operation for each condition that it spelled out before.

## Code

- [`products/urn-smith/src/contract/conditions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/conditions.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
