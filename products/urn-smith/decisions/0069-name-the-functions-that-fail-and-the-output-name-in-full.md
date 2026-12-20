# 0069: Name the functions that fail and the output name in full

Status: accepted

Date: 2026-12-20

PR: [#270](https://github.com/heyshadowsmith/urn-forge-next/pull/270)

## Context

[Decision 0030](0030-compile-each-body-and-leave-the-rest-to-hand-code.md) compiles each body to TypeScript, and `rt.cast` parsed each value that moves into a different definition.
`rt.ensure` checked the rules of an input or an output, and the generated `<name>Output` function gives the name of the output whose guard holds.
The name `cast` read as a TypeScript cast, which does no check, while the function parses the value and throws.
The name `ensure` did not say that the function fails.
A name such as `retryOutput` read as the output itself, not its name.
A blind read test picked `parseOrFail`, `checkOrFail` and `OutputName`.
The record 0030 had the status `amended by 0064`, from [decision 0064](0064-call-the-code-a-user-writes-the-implementation.md).
It now has the status `amended by 0069`.

## Options considered

- Keeping cast would read as a TypeScript cast, which checks nothing.
- Keeping ensure would not say that the function throws.
- Keeping the name Output would read as the output itself, not its name.
- Keeping the old names as aliases would leave two names for one function.

## Decision

The runtime function `cast` is now `parseOrFail`.
It parses a value into a definition, and throws a `Failure` with the URN of the operation when the value does not parse.
The runtime function `ensure` is now `checkOrFail`.
It runs the rule checks on a value, and throws a `Failure` with the URN of the operation when a check fails.

The generated function `<name>Output` is now `<name>OutputName`, such as `retryOutputName`.
An implementation can import `parseOrFail` from `runtime.ts`.
`rt`, `rt.parse`, `rt.fn` and `RuleIssue` keep their names.
The record 0030 does not change, except for its status.

## Consequences

An implementation that imports cast from runtime.ts must now import parseOrFail.
Code that calls a name like retryOutput must now call retryOutputName.
An out folder from an older build keeps stale runtime copies that still export cast.
Each tool folder holds the new runtime and generated files after the next build.

## Code

- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
