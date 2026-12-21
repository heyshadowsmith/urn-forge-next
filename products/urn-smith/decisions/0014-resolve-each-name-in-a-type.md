# 0014: Resolve each name in a type

Status: superseded by 0015

Date: 2026-12-08

PR: [#103](https://github.com/heyshadowsmith/urn-forge-next/pull/103)

## Context

A type names kinds, type parameters, definitions of the contract and definitions of other contracts.
A bad name should fail when the check reads the contract, not later when URN Forge generates code.

## Options considered

- Loading the core and standard contracts now would tie this check to contracts not written yet.
- Checking type arguments later would let a wrong generic pass every check until then.
- A type parameter that hides another name would give one name two meanings in a part.
- One scope for the whole contract would let a type parameter leak into parts that never declare it.
- Resolving names before the shape is right would report problems that a shape fix removes.
- `none` as any type would let a property or an input hold nothing.

## Decision

Each name in a type is one of these:

- a kind.
- a type parameter of the same part.
- a definition of this contract.
- the name at the end of a definition URN in `uses`.

The check refuses any other name under `urn:urn-forge:contract-language:rule:known-type`.
It refuses the name of a used rule or a used operation under `urn:urn-forge:contract-language:rule:type-is-a-definition`.
`none` is a type only as the `value` of an output.

A generic definition of this contract takes one type argument for each of its type parameters, and no other, under `urn:urn-forge:contract-language:rule:type-arguments-match`.
A function type has only `takes` and `gives`.
A type parameter cannot have the same name as another part, under `urn:urn-forge:contract-language:rule:one-meaning-per-name`.
The check resolves names only when the shape of the contract is right.

## Consequences

A contract with a shape problem shows no name problems until the author fixes the shape.
A wrong argument to a used definition passes the check until contracts load each other.
Renaming a definition breaks each type that names it, in the same contract.
A type from another contract needs its definition URN listed in `uses`.

## Code

- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`src/contract/type-names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/aa3c957de042121dbf0dfe913495abddb9af57f5/products/urn-forge/src/contract/type-names.ts)
