# 0106: Let an implementation return an unchecked value

Status: accepted

Date: 2026-12-27

PR: [#343](https://github.com/heyshadowsmith/urn-forge-next/pull/343)

## Context

The interface of an implementation asked for a checked type as the result of each operation, such as `Cents`.
But the generated function checks the value only after the implementation gives it.
Thus, correct code gave a plain value, such as a `Decimal`, and TypeScript refused it.
Agents then forced the type with `as Cents`, and TypeScript stopped its check of that value.

## Options considered

- Keeping the checked type as the result would refuse correct code, so agents would force it.
- A label on objects and maps too would refuse a correct copy, because a copy keeps the label.

## Decision

Each definition also gives an unchecked type, `Unchecked<Name>`, and the implementation returns that type.
A single value and a list have an optional brand of their definition.
Thus, a plain value fits, and a checked value of another definition does not.
An object, a map, a union and a definition that narrows another one add no brand.
The input of each operation and the checked result that a caller gets stay the same.
The rule `free-generated-name` refuses a part that gives the name of an unchecked type.

[Decision 0085](0085-check-each-value-at-the-edges-of-a-generated-function.md) makes this safe, because the generated function checks each value that the implementation gives.

## Consequences

Each definition gives one more type, so the name Unchecked<Name> is now taken.
Two object types with the same properties accept each other until the check of the value runs.

## Code

- [`products/urn-smith/src/emit/typescript/definitions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/definitions.ts)
- [`products/urn-smith/src/emit/typescript/context.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/context.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/emit/typescript/names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/names.ts)
