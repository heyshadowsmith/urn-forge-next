# 0134: Ask for a scenario at each number limit

Status: accepted

Date: 2026-12-30

PR: [#371](https://github.com/heyshadowsmith/urn-forge-next/pull/371)

## Context

An implementation often holds a limit of the contract as a number of its own.
Code could keep an old limit after the contract raised it, and verify still passed.

## Options considered

- A search of the code for old numbers would miss a limit that the code works out.

## Decision

`check coverage` refuses a number limit that no scenario reaches, under the new rule `covered-bound`.
The limits are the `bound` of `at-least-bound` and of `at-most-bound` in the definitions of the contract.
A scenario reaches a limit when it runs an operation with exactly that number at a place that the definition types.
One scenario is enough for each limit, whatever its operation.

The command leaves out a limit that another rule of the number refuses, and a limit that no input can have.
It asks for nothing at the limits of a text, a list or a map.

## Consequences

A contract with number limits can need more scenarios before verify passes.

## Code

- [`products/urn-smith/src/scenarios/bounds.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/bounds.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
