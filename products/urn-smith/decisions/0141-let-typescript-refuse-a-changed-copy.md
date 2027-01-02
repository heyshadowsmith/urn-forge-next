# 0141: Let TypeScript refuse a changed copy

Status: amended by 0144

Date: 2027-01-02

PR: [#398](https://github.com/heyshadowsmith/urn-smith/pull/398)

## Context

This record amends [decision 0137](0137-check-each-value-only-in-the-commands.md) and replaces [decision 0138](0138-check-each-object-inside-an-input-in-the-app.md).
TypeScript accepted a changed copy of a checked object, such as a gift card with a balance of 0.
So the finished app looked for such a copy in each input, on each call.
The code of an app must never make or change a checked value.
A mistake against that rule must show while someone writes the code.

## Options considered

- Keeping the check in the app would find the mistake only when the app runs.

## Decision

The type of each checked object, map and union has the brand `rt.Checked`, a class with a private member.
TypeScript leaves a private member out of a copy, so a changed copy has no brand, and does not fit.
The class exists only in the types.
The properties of these types are `readonly`, so TypeScript also refuses a change in place.
The name is a key of the private member, because a plain name breaks unions, narrowed definitions and generic maps.

Single values and lists keep the brand of Valibot, because a changed copy of these loses it already.

The finished app checks the rules of the input object, the rules of the operation and the change of state.
It does not look at the objects inside the input.
`setFullChecks` still checks each value, in the commands and in the tests of an app.

The shell of `docs-check` copied its checked settings, so its contract now has the operation `settings-in-use`.

## Consequences

An app in plain JavaScript, or one that forces a type, loses this protection.
An app that freezes a checked object must go on with the object itself, not with the result.

## Code

- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/emit/typescript/definitions.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/emit/typescript/definitions.ts)
- [`products/urn-smith/src/scenarios/finished-app.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/finished-app.ts)
