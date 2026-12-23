# 0007: Give each definition one exact structure

Status: amended by 0088

Date: 2026-12-08

PR: [#95](https://github.com/heyshadowsmith/urn-forge-next/pull/95)

## Context

The `definitions` section of a domain contract names every value that the domain accepts or answers.
Each value must have exactly one reading, so the structure of a definition must leave no room for two.

## Options considered

- Types nested inside properties would give one value two places to be defined, and no name to refer to.
- A key per kind, such as object: or array:, would let one definition hold two structures.
- Generic types without declared type parameters would leave each use unchecked.

## Decision

`definitions` maps a name to each definition, in one flat map.
A definition name is not a kind and not one of `none`, `always`, `otherwise`, `function` and `any`.

Each definition has `description`, `intent`, `type`, `type-parameters` and `rules`.
`type` is one of the seven kinds, `boolean`, `decimal`, `string`, `object`, `array`, `map` and `union`, or the name of a definition that this one narrows.

Each kind has its structure, and no other kind has it:

- an `object` has `properties`, with at least one property, and may have an `identifier`.
- an `array` has `items`.
- a `map` has `keys` and `values`.
- a `union` has `variants`, with at least two variants, and may have a `tag`.

A type is a name, or a map of one entry for a generic definition with its type arguments, such as `{list-of: {t: decimal}}`.
`type-parameters` maps each type parameter to `any` or to a list of kinds, and is `{}` when there are none.

## Consequences

The check does not yet resolve the names that a type uses, so a type may name a definition that does not exist.
The rules of a definition are not checked yet, beyond being a list.
Function types pass the structure check in any contract until a later check limits them to the core.

## Code

- [`src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`src/contract/problem.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/problem.ts)
