# 0015: Name every part by its URN

Status: amended by 0070

Date: 2026-12-08

PR: [#104](https://github.com/heyshadowsmith/urn-forge-next/pull/104)

## Context

A contract must say everything it means, so that a person or a tool can read it with no other source.
An authoring tool should not need the rules of URN Forge to know what a name means.

## Options considered

- Bare names for local parts would hide the domain that each name belongs to.
- Short names for other contracts would make each reference depend on a map elsewhere in the file.
- Core and standard parts as bare words would take their meaning from the version of URN Forge.
- A version range in uses would let a new release change what a contract means without an edit.
- Contract URNs with no version would leave the meaning of each outside part open.
- Leaving out empty fields would make a reader know each default.

## Decision

A contract names each part by its full URN, its own parts included.
Only kinds and type parameters are bare words.
Each reference must name a part of the correct sort.
A type names a definition, a rule use names a rule, and a `check` names an operation.
A URN of this contract names a part that the contract holds.

Each key of the `uses` section is the URN of another contract whose parts the contract names.
Its value is the exact version of that contract.
The core and standard contracts are in `uses` in the same way as other contracts.
When a URN names a part of another contract, that contract must be in `uses`.
Each entry in `uses` must be another contract that a URN in the file names.

A generic definition of this contract takes one type argument for each of its type parameters, and no other.
A function type has only `takes` and `gives`.
`none` is a type only as the `value` of an output.
The check resolves references only when the shape of the contract is right.

The check reports these problems under `known-part`, `right-sort`, `listed-contract`, `named-contract` and `type-arguments-match`, each under `urn:urn-forge:contract-language:rule:`.

## Consequences

Each reference is longer, and a contract repeats its own namespace and domain in each one.
Renaming a domain or a namespace rewrites every reference to its parts.
A typo in a namespace or a domain names another contract, which fails as a contract not in uses.
Moving to a new version of another contract is an edit to uses that a reviewer sees.

## Code

- [`src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
