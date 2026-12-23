# 0030: Compile each body, and leave the rest to hand code

Status: superseded by 0084

Date: 2026-12-10

PR: [#123](https://github.com/heyshadowsmith/urn-forge-next/pull/123)

## Context

The model keeps each body as a typed tree ([decision 0026](0026-keep-each-body-as-a-typed-tree.md)).
Code that a person or an agent writes gives the outputs of each operation with the body `none` ([decision 0012](0012-give-each-operation-ordered-outputs.md)).
Such an operation can have two or more outputs, each with a guard.

## Options considered

- Reading the body tree at run time would be slower and hide its types from tsc.
- Hand code for every operation would let the code drift from the bodies of the contract.
- Letting hand code pick the output would let it skip the guards of the contract.

## Decision

Each operation with a body compiles to a TypeScript function.
A `let` becomes a `const` line, or a function that runs immediately in an expression.
A read after a guard is a cast read, and `rt.cast` parses each value that moves into a different definition.
The function checks the rules of its input at each call, and the rules of its output before it returns.
A name that is a reserved word gets a trailing `_`.
The core operations `if`, `make`, `apply`, `has` and `variant` compile to inline code only.

Each operation with the body `none` is a member of the `<Domain>Implementation` interface of the generated file.
An implementation file `<domain>.implementation.ts` implements the interface as `export const implementation`.
An operation with two or more outputs gives a tagged result, `{ output, value }`.
The generated code runs the guards, and calls one function of the implementation for each output with a value.

## Consequences

Each contract with an operation whose body is `none` needs a hand-written `<domain>.core.ts`.
A broken rule at run time throws a `Failure`, not a parse result.

## Code

- [`src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
