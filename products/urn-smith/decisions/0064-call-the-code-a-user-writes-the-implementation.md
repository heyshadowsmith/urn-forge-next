# 0064: Call the code a user writes the implementation

Status: amended by 0097

Date: 2026-12-19

PR: [#256](https://github.com/heyshadowsmith/urn-forge-next/pull/256)

## Context

A person or an agent writes the operations of a domain that have no body ([decision 0030](0030-compile-each-body-and-leave-the-rest-to-hand-code.md)).
The docs called that code the core, or hand code, and it lived in the file `<domain>.core.ts`.
URN Smith also ships the core contract, whose generated file is `core.gen.ts`.
Fifteen records of the product use the old words, and each has the status `amended by 0064`.

## Options considered

- Implementation names what the code does for the contract, with no clash with the core contract.
- Hand code says who writes it, not what it is, and an agent writes most of it.

## Decision

The code that a person or an agent writes for a domain is its implementation.
It lives in the file `<domain>.implementation.ts`, and exports `implementation` with the type `<Domain>Implementation` from the generated file.
The `build` command writes the stub of the implementation when the file is not there.
The rules `implementation-present`, `implementation-returns` and `pure-implementation` of scenario checking replace `core-missing`, `core-threw` and `pure-core`.
The records that use the old words do not change, except for these names.

## Consequences

The word core now names only the core contract and the primitives it ships.
A folder with a `<domain>.core.ts` file must rename it, or `build` writes a new stub.
The rules implementation-present, implementation-returns and pure-implementation replace the old names.

## Code

- [`products/urn-smith/src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
- [`products/urn-smith/src/emit/typescript/write.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/write.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
