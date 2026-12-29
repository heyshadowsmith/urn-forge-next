# 0128: Refuse a type that would not compile

Status: accepted

Date: 2026-12-29

PR: [#365](https://github.com/heyshadowsmith/urn-forge-next/pull/365)

## Context

This record amends [decision 0020](0020-refuse-cycles-and-definitions-with-no-finite-value.md), which decision 0084 also amends.
By decision 0020 a definition can name itself when it has a finite value.
The TypeScript type of a generic list, map or object is an `interface`, so a definition can reach itself through it.
A generic definition that narrows another one, or that is a union, has a type alias.
TypeScript refuses an alias that reaches itself, so the generated file did not compile, though each command of URN Smith accepted the contract.

## Options considered

- Making these types compile can still come later, but a refusal cannot be added after the release.

## Decision

`check contract` refuses a definition that reaches itself through a generic narrowing or a generic union, under the new rule `no-cycle-through-generic`.
The check follows narrowings, the variants of unions, and the type arguments of such a generic definition.
An object, a list or a map ends the chain, because TypeScript reads what it holds later.

The message names the generic definition and tells why it does not work.
The fix gives the definition to write in its place, with the type that it narrows, its type arguments and the rules to add.

## Consequences

An author must write one more definition, with no type parameter, for a type that refers to itself.

## Code

- [`products/urn-smith/src/contract/type-loops.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/type-loops.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
