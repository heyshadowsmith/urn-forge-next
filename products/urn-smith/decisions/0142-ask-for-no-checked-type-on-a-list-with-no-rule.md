# 0142: Ask for no checked type on a list with no rule

Status: accepted

Date: 2027-01-02

PR: [#399](https://github.com/heyshadowsmith/urn-smith/pull/399)

## Context

This record amends [decision 0029](0029-emit-each-definition-as-a-branded-schema-and-a-type.md).
Each list of a contract has a definition, and each definition had a brand that only a check gives.
An app that made a list of numbers had to check it, or force its type, also when the list had no rule.

## Options considered

- Leaving out the brand would let one list pass as another.

## Decision

The brand of a list is optional when the list has no rule, and each list that it narrows has none.
TypeScript then takes a list that the app made, and still refuses a checked list of another definition.

The rules of the items do not count, because each item still has to be a checked value.
A list with a rule keeps its full brand.
Maps, objects and unions keep theirs too.

## Consequences

An app can build a list with no rule from checked items, and hand it over as it is.

## Code

- [`products/urn-smith/src/emit/typescript/definitions.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/emit/typescript/definitions.ts)
