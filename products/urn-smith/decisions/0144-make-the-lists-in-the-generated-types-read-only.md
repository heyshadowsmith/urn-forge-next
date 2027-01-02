# 0144: Make the lists in the generated types read-only

Status: accepted

Date: 2027-01-02

PR: [#403](https://github.com/heyshadowsmith/urn-smith/pull/403)

## Context

This record amends [decision 0141](0141-let-typescript-refuse-a-changed-copy.md).
That decision made the properties of a checked object `readonly`, but not the lists in them.
So TypeScript accepted `account.packs.push(pack)`, also when the account then broke one of its rules.
The finished app does not look at the objects inside an input, so it accepted that account too.

## Options considered

- Making only checked lists read-only would stop an operation from giving back a list that it got.

## Decision

Each list in the generated types is a `ReadonlyArray`, in the checked types and in the unchecked types.
TypeScript thus refuses to add, replace, remove or sort the items of a list in place.
A new list from checked items, such as `[...cards, card]`, still fits a list with no rule.

## Consequences

A function in an app that takes such a list must say that it only reads the list.
Code that adds items one by one must finish the list before it gives the list a generated type.

## Code

- [`products/urn-smith/src/emit/typescript/context.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/emit/typescript/context.ts)
- [`products/urn-smith/src/emit/typescript/definitions.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/emit/typescript/definitions.ts)
