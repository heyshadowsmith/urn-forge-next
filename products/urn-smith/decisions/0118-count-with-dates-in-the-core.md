# 0118: Count with dates in the core

Status: accepted

Date: 2026-12-28

PR: [#354](https://github.com/heyshadowsmith/urn-forge-next/pull/354)

## Context

[Decision 0084](0084-keep-implementation-out-of-contracts.md) keeps in the core only the operations that an implementation cannot write in the pure subset.
An implementation can count days in the pure subset, but only with its own code for month lengths and leap years.
In trials, agents wrote that code by hand, or first tried `Date.UTC` and `Date.parse`.
`check purity` refused those with a message about the clock, which they do not read.
One agent wrote 19 scenarios that tested only the calendar.

## Options considered

- Doing the arithmetic in each app would need its own calendar scenarios each time.
- Allowing Date.UTC would read February 30 as March 2, and would not work outside TypeScript.
- A full date type would need the same operations, and a new word that each target must learn.

## Decision

The core has three operations on date texts, with no time zone:

- `days-between` gives the number of days from `start` to `end`.
- `add-days` gives the date a number of `days` after `date`, or before it.
- `add-months` gives the date a number of `months` after `date`, or before it.
  Its input `missing-day` is `last-day`, `first-of-next-month` or `reject`, and it applies when the month does not have the day.

This amends decision 0084, so the core may also hold calendar arithmetic.
The names come from a blind test, in which four readers who saw only the code gave the correct answer for each line.

`check purity` gives `Date.UTC`, `Date.parse` and a `new Date` with a value their own message, which names the operations of the core.

## Consequences

The core now holds calendar arithmetic, but no other logic that an app can write itself.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`products/urn-smith/src/value-generator/second-time.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/second-time.ts)
- [`products/urn-smith/src/scenarios/impure.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/impure.ts)
