# 0127: Try the first and the last day of each date

Status: accepted

Date: 2026-12-28

PR: [#364](https://github.com/heyshadowsmith/urn-forge-next/pull/364)

## Context

By [decision 0094](0094-reach-more-inputs-in-the-property-run.md) the property run makes random dates, which are seldom near the first or the last year.
Code that adds days or months to a date fails for a result outside the years 0001 to 9999, and the run did not find it.

That decision also gives a warning when fewer than 20 different inputs are left.
An operation with fewer than 20 possible inputs, such as the price of one of three zones, could never pass `--strict`.

## Options considered

- Leaving out these days would let verify pass an app that one valid date makes fail.

## Decision

The property run also tries the first and the last day that the rules of each `date` and `date-time` allow.
It puts them in its own inputs, and in the inputs of up to 10 scenarios.

When an input type has at most 100 possible values, the run tries each of them, and gives no warning about too few inputs.
The check of a rule gets no warning either when its input type already has that rule, because it can only give `true`.

## Consequences

An app that adds to a date and does not limit its years fails verify.

## Code

- [`products/urn-smith/src/value-generator/value-generator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/value-generator.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/judge.ts)
