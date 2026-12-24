# 0099: Resolve local times at a clock change

Status: accepted

Date: 2026-12-24

PR: [#328](https://github.com/heyshadowsmith/urn-forge-next/pull/328)

## Context

`from-parts` fails on a local time that a clock change skips or repeats, such as 02:30 in Prague on March 28, 2027.
The core had no operation that gives an instant for such a time, or that gives the offset of a zone.
A decimal always keeps its shortest form, so an app had no exact way to write a price as 1.50.

## Options considered

- The operation from-parts could take the choice itself, so there would be one operation and not two.
- The method toFixed could always round half up, but the code would then hide that it rounds.

## Decision

The core gets the operation `resolve-time`.
It takes a local time, a zone and `disambiguation`, which is `earlier`, `later`, `compatible` or `reject`, as in `Temporal` of JavaScript.
It gives the instant, and tells if the local time is `normal`, `skipped` or `repeated`.
`from-parts` stays, and still fails on a time that does not occur exactly once.

The core also gets the operation `offset-at`, which gives the offset of a zone from UTC at an instant.
The tests compare both operations with a second version, which reads `tzdata.zi` with its own reader.

`Decimal` gets the method `toFixed`, which takes the digits after the point and the rounding.
The rounding has no default.

Two new readers read the names in code, each with different names.
Both understood `offset-at` and `toFixed`, and neither found `choice` or `occurrence` clear, so the names are `disambiguation` and `status`.
The readers also saw some notes about the operations, so this test was not fully blind.

## Consequences

An app must handle the status itself when it wants to tell a user that the time moved.
The names of the choices freeze with the first release, so a change to them would break apps.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/value-generator/second-time.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/second-time.ts)
