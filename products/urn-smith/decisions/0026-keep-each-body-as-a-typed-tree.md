# 0026: Keep each body as a typed tree

Status: amended by 0084

Date: 2026-12-10

PR: [#118](https://github.com/heyshadowsmith/urn-forge-next/pull/118)

## Context

Each emitter would need to infer the type of each node again.
The check already finds the type of each node, then throws it away.
An emitter must fill in each message of a rule with its arguments.

## Options considered

- A tree with no types would make each emitter repeat the type engine.
- Raw message text would make each emitter parse its braces.
- Leaving out the parameters would make each emitter read the input of each check.

## Decision

The model of an operation holds its outputs in order, and the body as a tree of nodes, or `none`.
The guard of each output is `always`, `otherwise` or a tree.
[Decision 0081](0081-name-an-operation-in-each-guard.md) changes this: the guard of an output names an operation, and holds no body.
Each node of a tree holds the type that the body check gave it, after the check binds each type variable.
A type that a body does not set holds the kinds that it can take.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the model of an operation holds no body, and the model of a rule stays as this record says.

The model of a rule holds its parameters: the properties of the input of its check, except the names that its places reserve.
Its failure message and its fix are lists of text and parameter names.

## Consequences

A node has the type of its kind, so a path to a narrowed definition loses its name.
A snapshot holds a type at every node, so it is much larger than the contract.
A type that a body leaves open shows as open, with the kinds it may take.

## Code

- [`src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
