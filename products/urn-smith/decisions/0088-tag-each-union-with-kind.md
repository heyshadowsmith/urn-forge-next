# 0088: Tag each union with kind

Status: accepted

Date: 2026-12-23

PR: [#313](https://github.com/heyshadowsmith/urn-forge-next/pull/313)

## Context

A union could have a tag with a name of its own, or no tag.
A union with no tag picked its variant by the JSON type of the value.

A decimal is a string in JSON, so that it keeps each digit.
Thus, an amount of 5 beside a note became the note `"5"` when a program saved it and read it back.
With no string variant, the parse refused the saved amount.
When a variant was a union or a type parameter, the generated code picked it by the wrong JSON type and refused correct values.

## Options considered

- Decimals as JSON numbers would lose digits in each program that reads them with JSON.parse.
- A tag only where the check needs it would change the saved data when a union gets a decimal later.
- A tag name that the author chooses would be one more name that can break saved data when it changes.

## Decision

Each union has a tag, and the tag is always the property `kind`.
A contract has no field for the tag.
Each variant is an object definition with no property `kind`, and the check refuses another variant with `tagged-variants`.

The contract-checking contract describes YAML that people write, such as `uses: none`, so only its unions can have no tag.
Such a union has `untagged: true`, and the check refuses that field in another contract with the new rule `untagged-union`.
The rule `distinct-variants` is gone, and a test makes sure that each variant of these unions has its own JSON type.

## Consequences

An author puts a string, a decimal or a list in an object before it can be a variant.
An app must convert JSON from another system when that JSON has a different tag or no tag.
The name of a variant is in the saved data, so a new name breaks old data until a lock file guards it.

## Code

- [`products/urn-smith/src/contract/identity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/identity.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
