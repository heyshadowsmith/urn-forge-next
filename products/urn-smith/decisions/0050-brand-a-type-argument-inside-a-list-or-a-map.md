# 0050: Brand a type argument inside a list or a map

Status: superseded by 0084

Date: 2026-12-15

PR: [#191](https://github.com/heyshadowsmith/urn-forge-next/pull/191)

## Context

[Decision 0035](0035-emit-the-type-arguments-that-the-check-inferred.md) writes the `<Name>Fields` type for each type argument of an object definition when the input of the operation names its type parameter.
A list or a map in the input holds branded values, such as the list that `entries` gives.
So `core.at<core.EntryFields<Output>>(...)` took the list of `core.entries<OutputFields>(...)`, and the two types did not fit.
No test ran the TypeScript check on the code that the emitter writes for `contract-checking`.
So the error stayed hidden.

## Options considered

- Use the Fields type only for a bare T property, and the branded type for T inside a list or map.
- Keep the rule, and cast a generic argument with as never when its type differs from the target.

## Decision

The emitter writes the `<Name>Fields` type for a type argument only when a property of the input has the type parameter itself as its type.
The type parameter can be only in a list, a map or another definition of the input.
In this case, the emitter writes the branded type, such as `core.reduce<Line, rt.Decimal>(...)`.
For a type parameter that only the output names, the emitter continues to write the branded type, as for `fail`.

## Consequences

Emitted code that passes a list or map from one generic call to the next type-checks.

## Code

- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/value-generator/suite.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/suite.test.ts)
