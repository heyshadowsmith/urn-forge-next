# 0107: Check the types of an implementation, and refuse forced ones

Status: amended by 0109

Date: 2026-12-27

PR: [#343](https://github.com/heyshadowsmith/urn-forge-next/pull/343)

## Context

The `test` command removes the types of an implementation before it runs the code.
Thus, an agent saw a wrong type only when it ran TypeScript itself.
A cast such as `as Cents` also hid a wrong value from TypeScript.

## Options considered

- Leaving types to the editor would let test pass code that TypeScript refuses.
- Refusing only as would leave any, @ts-ignore and type promises as other ways to hide a mistake.

## Decision

The `test` command compares the types of each implementation with the generated types before it runs a scenario, under the rule `implementation-fits-types`.
When a type does not fit, `test` runs no scenario of that contract.
The rule `unforced-types` refuses a cast, `any`, a `@ts-` comment that hides a problem, and a function that promises a type.
It permits `as const`, `satisfies` and `!`, and it does not stop the scenarios.

Both rules read the files that `pure-implementation` reads.
They use fixed TypeScript options and the copy of Valibot of URN Smith, so each computer gives the same result.
The runtime gets `isRecord`, so an implementation can read an unknown value with no type promise.

The scenario-checking contract holds the two rules with no check, so it now holds 16 of these rules and not the 14 of [decision 0104](0104-hold-rules-with-no-check-in-the-test-contract.md).
The rules add to [decision 0061](0061-write-each-core-in-a-pure-subset-of-typescript.md), and do not change it.

TypeScript does not report each extra property in an object that a function returns.
The check of the returned value still refuses such a property.

## Consequences

An implementation that forces a type fails test until the cast is gone.
The first contract in a run of test takes about half a second longer.

## Code

- [`products/urn-smith/src/scenarios/types.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/types.ts)
- [`products/urn-smith/src/shell/implementation-files.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/implementation-files.ts)
- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/run.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
