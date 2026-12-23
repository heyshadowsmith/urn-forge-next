# 0086: Freeze what an implementation must not change

Status: accepted

Date: 2026-12-23

PR: [#311](https://github.com/heyshadowsmith/urn-forge-next/pull/311)

## Context

[Decision 0062](0062-keep-no-state-in-a-core-between-calls.md) refuses state that an implementation keeps between calls.
But the pure subset does not find a write through `Object.assign` or through an alias.
The `test` command loaded the implementation again for each call, so it saw only the first call.
An app loads the implementation one time, so the same input gave `a1`, `a2` and `a3` in three calls.
Decision 0062 had the status `amended by 0064` before this record.

An implementation could also change its input.
[Decision 0085](0085-check-each-value-at-the-edges-of-a-generated-function.md) gives it a copy, so the caller sees no change, but the bug stayed hidden.

## Options considered

- A static check that follows each alias would miss some writes and refuse some correct code.

## Decision

Each exported function of an operation freezes the parsed input before it calls a condition or the implementation.
The output of the function is not frozen.

The sandbox of `test` freezes each top-level value of an implementation, and of each file that it imports, after the file loads.
It does not freeze a regular expression, because `replace` writes its `lastIndex`.
The `test` command makes each call of a scenario and of the property run two times, against one load of the implementation.
When the two answers differ, `test` reports the new rule `same-output`.

A problem of `implementation-returns` at a scenario now has a fourth line with the cause, so a write to a frozen value names its property.

## Consequences

An implementation that changes its input now throws, in test and in an app.
The test command calls each implementation two times, so its scenarios take a little longer.
State that shows only after more than two calls, or with different inputs, can still pass test.

## Code

- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/sandbox.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/sandbox.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
