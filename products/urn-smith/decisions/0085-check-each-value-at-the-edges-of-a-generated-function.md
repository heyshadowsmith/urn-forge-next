# 0085: Check each value at the edges of a generated function

Status: accepted

Date: 2026-12-23

PR: [#310](https://github.com/heyshadowsmith/urn-forge-next/pull/310)

## Context

[Decision 0029](0029-emit-each-definition-as-a-branded-schema-and-a-type.md) says that a caller parses a value before it can use it as the type of a definition.
Only TypeScript makes a caller do that.
A caller in JavaScript, a value from `JSON.parse` and a value with an `as` cast all went into a generated function with no check.
The function then gave an incorrect answer and no error.
The value that an implementation gave back also went to the caller with no check of its type.
Decision 0029 had the status `accepted` before this record.

## Options considered

- A parse at every call, inside generated code too, would parse the same value again and again.

## Decision

Each exported function of an operation parses its input with the schema of the input, and throws a `Failure` in the name of the operation.
It also parses each value that the implementation gives back with the schema of the output.

An operation that is the check of a rule or a condition also has a function with a trailing `$`, which takes a parsed input.
The checks of rules and the conditions in generated code call that function, so a rule can check the value that holds it.
No name of a contract can give a name with a `$`.

A value of a type parameter parses as a JSON value of the types that the parameter lists.

An object is a plain object, so the parse refuses a `Map`, a `Set`, a `Date` and an instance of a class.
A property or a key whose value is `undefined` counts as missing.

## Consequences

A caller that passed a bad value and got an answer now gets a failure.
Each call from outside costs one parse of its input and one parse of its output.
The implementation gets a copy of the input, not the object that the caller gave.

## Code

- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/emit/typescript/context.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/context.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
