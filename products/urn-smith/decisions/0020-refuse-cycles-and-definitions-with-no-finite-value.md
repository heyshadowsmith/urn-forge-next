# 0020: Refuse cycles and definitions with no finite value

Status: amended by 0084

Date: 2026-12-08

PR: [#112](https://github.com/heyshadowsmith/urn-forge-next/pull/112)

## Context

A body or a check that reaches itself never ends when it runs.
A narrowing that reaches itself has no base kind.
A definition with no finite value can have no value at all.

## Options considered

- Following a check into the rules of its input would make the core contract cyclic.
- Allowing recursive bodies would need a proof that each one ends.
- Refusing every self reference would forbid trees and lists of nodes.

## Decision

The check builds a graph of the parts of the set and refuses each cycle in it.
A definition has an edge to the definition that it narrows.
An operation has an edge to each operation that its body and its guards call.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: an operation has an edge only to each operation that its guards name.
An operation also has an edge to each rule that the contract uses on the operation or on its outputs.
A rule has an edge to its check.

The check follows each edge into the other contracts of the set.
The check reports under `acyclic-parts` each part of this contract that is on a cycle.

When a definition has a finite value, it can name itself.
A list, a map and an optional property always have one.
An object has one when each of its required properties has one.
A union has one when one of its variants has one.
The check refuses each definition that has no finite value under `finite-definition`.
The full URN of each rule starts with `urn:urn-forge:contract-language:rule:`.

## Consequences

A recursive computation must be written with reduce over a list.
A rule cannot run a check whose body needs that same rule.
The check reports each part on a cycle, so one cycle gives several problems.

## Code

- [`src/contract/cycles.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/cycles.ts)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
