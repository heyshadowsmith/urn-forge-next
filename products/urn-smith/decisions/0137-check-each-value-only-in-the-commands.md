# 0137: Check each value only in the commands

Status: amended by 0141

Date: 2026-12-31

PR: [#377](https://github.com/heyshadowsmith/urn-smith/pull/377)

## Context

This record amends [decision 0085](0085-check-each-value-at-the-edges-of-a-generated-function.md) and [decision 0086](0086-freeze-what-an-implementation-must-not-change.md).
By these two decisions, each generated function parses its whole input and output on every call, and gives the implementation a frozen copy.
An app that calls one function from another thus checks the same data again and again.
In a trial app with 18,000 lessons, one search took 4.5 seconds, and 0.3 seconds with only the check of the saved data.
Agents moved rules out of their contracts to make their apps faster.

## Options considered

- Dropping all checks in the app would let it make a change of state that the contract forbids.
- Leaving the checks on by default would keep each app slow until someone finds the switch.

## Decision

The function `setFullChecks` in `runtime.ts` turns the checks of decisions 0085 and 0086 on or off, for each generated function of its folder.
They are off until something turns them on.
Each URN Smith command turns them on, for the code that it grades and for its own code.
The tools of the repository and their tests turn them on too.
An app can turn them on in its tests, but `check purity` refuses an implementation that uses `setFullChecks`.

When they are off, a function still checks three things:

- the rules of the input object itself.
- the rules of the operation.
- the change of state, as [decision 0112](0112-check-each-transition-in-the-generated-function.md) tells.

It does not check the values inside the input or the output, and the implementation gets the object of the caller.
Thus, an app checks outside data with `parse` when the data comes in.
A value that the implementation returns gets its checked type, as [decision 0106](0106-let-an-implementation-return-an-unchecked-value.md) tells, but only the commands check it.
`parseOrFail` and `checkOrFail` always check.

`test scenarios` and `test inputs` make each accepted call again with the checks off, and compare the two answers.
When the input has no value for an optional property, they also give `undefined` for it.
They also try inputs that a rule of the input object refuses, and both ways must refuse them.
A different answer, or a changed input, breaks the rule `same-output`.

## Consequences

A mistake that the commands miss no longer stops the app, so the app goes on with a wrong answer.
A function in an app no longer refuses a wrong value from plain JavaScript or from a forced type.

## Code

- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/scenarios/finished-app.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/finished-app.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/judge.ts)
- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/shell/sandbox.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/shell/sandbox.ts)
- [`products/urn-smith/src/shell/full-checks.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/shell/full-checks.ts)
- [`tools/full-checks.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/tools/full-checks.ts)
