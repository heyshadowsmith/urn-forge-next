# 0022: Check identifiers, references and union tags

Status: amended by 0088

Date: 2026-12-08

PR: [#114](https://github.com/heyshadowsmith/urn-forge-next/pull/114)

## Context

An identifier that is optional or a list cannot tell records apart.
A reference to a record must point at a contract that can identify one.
A reader must tell the variant of a union value from the value alone.

## Options considered

- Allowing an optional identifier would let two records share no identifier.
- Allowing untagged unions of two objects would make a reader guess the variant.
- Letting identifies name any contract would let a reference point at nothing.

## Decision

The `identifier` of an object names a required property whose kind is `string` or `decimal`.
When an identifier does not name such a property, the check refuses it under `identifier-property`.

The `identifies` of a definition names this contract or a contract in `uses`.
That contract has a definition with an identifier.
When the named contract is not such a contract, the check refuses it under `identified-contract`.

Each variant of a union with a `tag` is an object definition that does not have the property that the tag names.
When a variant is not such an object definition, the check refuses it under `tagged-variants`.
No two variants of a union with no tag have the same JSON type.
When a variant has the same JSON type as an earlier variant, the check refuses it under `distinct-variants`.
The full URN of each rule starts with `urn:urn-forge:contract-language:rule:`.

## Consequences

A union of two object definitions needs a tag.
A contract that identifies another must list it in uses.
The JSON type rule treats an object and a map as the same type.

## Code

- [`src/contract/identity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/identity.ts)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
