# 0090: Limit the depth and the size of a value

Status: accepted

Date: 2026-12-23

PR: [#315](https://github.com/heyshadowsmith/urn-forge-next/pull/315)

## Context

The docs say that a parse never throws for a bad value.
But a chain of objects with approximately 1000 levels stopped the parse with a `RangeError`.
The exact depth was different for each runtime and each definition.

`rt.readJson` makes each number exact, so the 11 characters of `1e100000000` took 7 seconds and 282 MB.
A power had no limit, and a decimal removed the zeros at its end one at a time.
Thus, a few bytes from a stranger could stop a server.

## Options considered

- Catching the crash in place of a fixed limit would refuse a value on one machine and accept it on another.
- A parse with no depth limit would need its own walk of each value in place of the one that Valibot has.

## Decision

The runtime has four fixed limits:

| What | Limit | Past the limit |
| --- | --- | --- |
| The levels of lists and objects in a value | 500 | `rt.parse` gives an issue at the first part that is too deep. |
| The exponent of a number in JSON | 10000, above and below zero | `rt.readJson` throws a `Failure`. |
| The digits of a power | 10000 | `pow` throws a `Failure` before it does the work. |
| The levels of JSON text | What JavaScript can read | `rt.readJson` throws a `Failure`. |

The deepest shapes that we measured parse at 930 levels, so 500 leaves room for a caller that already uses some of the stack.
A decimal now removes all the zeros at its end in one step.

## Consequences

A contract with a chain of more than 500 linked values must keep them in a list.
Each parse also measures the depth of the value, which took about a tenth of the parse time in a test.

## Code

- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
