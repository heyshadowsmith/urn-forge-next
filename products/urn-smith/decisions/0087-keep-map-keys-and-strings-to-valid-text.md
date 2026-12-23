# 0087: Keep map keys and strings to valid text

Status: accepted

Date: 2026-12-23

PR: [#312](https://github.com/heyshadowsmith/urn-forge-next/pull/312)

## Context

A contract could give a map any type for its keys, but a key of a JSON object is always a text.
The parse read each key as its type, so the keys `"1"`, `"1.0"` and `"01"` of a decimal became one key.
Two of the three entries were gone, with no issue.
A map with `boolean` keys refused each key, and the generated code of a map with object keys did not type-check.

A string could hold half of a surrogate pair, such as `"\ud800"`.
UTF-8 has no form for such a half, so `sha256` gave one hash for texts that are different.
Go and Rust, which URN Smith plans to emit, have no such strings.

## Options considered

- Decimal keys with an issue for two equal keys would still need rules for numbers as keys in Go and Rust.
- A hash of a different form of the text would not be the standard SHA-256.

## Decision

The keys of a map are `string`, or a definition that narrows a string.
`check` refuses all other keys, a type parameter included, with the new rule `string-keys`.

The parse of a string refuses half of a surrogate pair, in a value and in a key.
Thus, `check` also refuses it in a contract, because it parses the contract.

An issue of a map key starts with the key, so the reader does not look at the value.

## Consequences

An author who wants numbers as keys writes them as strings.
A text that is cut in the middle of an emoji now gets an issue.

## Code

- [`products/urn-smith/src/contract/identity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/identity.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
