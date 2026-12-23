# 0025: Model each domain contract on its own

Status: amended by 0084

Date: 2026-12-10

PR: [#117](https://github.com/heyshadowsmith/urn-forge-next/pull/117)

## Context

The check reads the new format, but nothing builds code from it.
Each emitter needs one input that holds every fact of a contract.
An emitter in another language must read the model without the checker.

## Options considered

- One model for the whole set would repeat the core contract in every snapshot.
- Expanding each generic use would give each use a new unnamed type.
- Flattening each narrowing would hide which definition owns each rule.
- Writing decimals as JSON numbers would let most JSON readers round them.

## Decision

URN Forge builds a model of each file of a checked set, and only from a set with no errors.
A model holds only the parts of its own contract, and names each part of a different contract by its URN.

A model keeps each generic definition and each type application as the contract writes them.
A definition that narrows a different definition keeps the type that it narrows and its own rules.
It also holds its kind after each narrowing.
Each property of an object says if the `required` rule of the object names it.
The `required` rule also stays in the rules of the object.
Each variant of a union with no tag holds its JSON type.

Each value names its kind, such as `{"decimal": "0.25"}` or `{"string": "draft"}`, as a literal of a body does.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: a contract has no body, and the values of the model keep this form.
The string of a decimal holds all of its digits.

## Consequences

An emitter that needs a part of another contract reads that contract's model.
An emitter checks a narrowed value against each definition in its chain.
A set with an error gives no model, so a build stops at the check.
Two models live side by side until the capability contracts go away.

## Code

- [`src/model/model.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/model.ts)
- [`src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
