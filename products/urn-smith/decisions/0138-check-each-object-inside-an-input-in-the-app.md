# 0138: Check each object inside an input in the app

Status: superseded by 0141

Date: 2027-01-01

PR: [#378](https://github.com/heyshadowsmith/urn-smith/pull/378)

## Context

This record amends [decision 0137](0137-check-each-value-only-in-the-commands.md).
By that decision, a finished app checks the rules of the input object itself, and no value inside it.
TypeScript accepts a changed copy of a checked object, so only the app can refuse it.
In a trial app, a copy of an active gift card with a balance of 0 breaks a rule of the card.
The app still put money on that card, and the commands refused it.

## Options considered

- Checking only one level down would still miss a changed copy in a list or a map.

## Decision

Check the rules of each object in the input, at each depth, also in lists, maps and unions.
A map counts as an object, and the app also checks the rules of its keys.
The app gives the same rule and the same path as the commands.

TypeScript refuses a changed copy of a list, a text or a number, so the app does not check their own rules.
It also refuses an object without a required property, so the app checks `required-properties` only for the input object itself.

`test scenarios` and `test inputs` also try inputs with a refused object at each depth, and both ways must refuse them.

## Consequences

A call with a list of 20,000 objects that have a rule takes about 2 ms longer.

## Code

- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/scenarios/finished-app.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/finished-app.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/judge.ts)
