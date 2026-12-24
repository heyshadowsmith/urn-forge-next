# 0101: Read the YAML of a contract into tagged values

Status: accepted

Date: 2026-12-24

PR: [#331](https://github.com/heyshadowsmith/urn-forge-next/pull/331)

## Context

The contract-checking contract describes the YAML that an author writes, such as `none` or the name of a type.
These values have no tag, so [decision 0088](0088-tag-each-union-with-kind.md) let this one contract use `untagged: true`, which `check` refused in each other contract.
A wrong value in such a union got the message "Must be one of its variants", which does not tell the author what to write.

## Options considered

- Keeping untagged for our own contract would keep a second kind of union that no user can have.
- Tags in the YAML would make each contract longer to write and harder to read.

## Decision

`check` reads the YAML of a contract into tagged values before the parse.
`none` becomes an empty map or list, `any` becomes each kind, and a type or an argument gets the tag `kind`.
The YAML that an author writes stays the same, and each problem still names its path in that YAML.
Where a value cannot be in its place, the message tells what the place takes.

The contract language has no `untagged`, and the rule `untagged-union` is gone.
This replaces the part of decision 0088 about unions with no tag.

## Consequences

The scenarios of the contract language show tagged values, not the YAML that an author writes.
A new place in the contract language must also be added to the reader.

## Code

- [`products/urn-smith/src/contract/tagged.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/tagged.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
