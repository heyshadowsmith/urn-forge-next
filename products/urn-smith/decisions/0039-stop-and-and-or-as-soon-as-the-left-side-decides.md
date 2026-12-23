# 0039: Stop and and or as soon as the left side decides

Status: superseded by 0084

Date: 2026-12-11

PR: [#137](https://github.com/heyshadowsmith/urn-forge-next/pull/137)

## Context

[Decision 0030](0030-compile-each-body-and-leave-the-rest-to-hand-code.md) compiles each body to TypeScript.
It compiles the core operation `if` to inline code, so only the chosen branch runs.
It compiled a call to `and` or `or` as a call to a function, so the code ran the two sides before the call.

The body of each core operation `starts-with`, `ends-with` and `contains` has an `and`.
The left side of this `and` checks that the part fits in the text, and the right side slices the text.
But the slice also ran when the part did not fit, and then it stopped with the error `the range is outside the text`.
The `why-guard` contract is the first to call `contains` with a part longer than the text.

## Options considered

- Rewriting the bodies of starts-with, ends-with and contains with if would fix three operations and leave the trap for each new body that guards with and.
- A slice that gives an empty text for a range outside the text would hide the range errors of callers.

## Decision

This record extends decision 0030.
Decision 0030 stays accepted.

A call to the core operation `and` compiles to `&&`, and a call to `or` compiles to `||`.
The code runs the right side only when the left side alone does not give the result.

## Consequences

The core operations starts-with, ends-with and contains give false for a part that does not fit in the text, where they failed before.
A body can put a guard on the left of and or or, and the right side runs only when the guard lets it.
Each tool rebuilds its core.gen.ts, and the generated code of gh and doctor changes with no change in what it returns.
The functions and and or stay in core.gen.ts for hand code to call, and a call to them still runs both sides.

## Code

- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/contracts/core.generated.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.generated.ts)
- [`products/urn-smith/src/value-generator/suite.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/suite.test.ts)
- [`products/urn-smith/src/contracts/core.implementation.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.test.ts)
