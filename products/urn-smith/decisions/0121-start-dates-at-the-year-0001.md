# 0121: Start dates at the year 0001

Status: accepted

Date: 2026-12-28

PR: [#357](https://github.com/heyshadowsmith/urn-forge-next/pull/357)

## Context

The format `date` accepted the year 0000, but a timestamp starts at the year 0001.
In a trial, an app passed `verify --strict`, and `timestamp-of` still failed on the valid date `0000-01-01`.
`test inputs` never tried such a date.

## Options considered

- Giving timestamps a year 0000 would leave other tools unable to read some of them.
- Leaving it would keep a date that passes every check and still fails in an app.

## Decision

The formats `date` and `date-time` hold the years 0001 to 9999.
`days-between`, `add-days`, `add-months` and `timestamp-of` refuse the year 0000 too, and their messages name the years.

Midnight in UTC on each valid date is now a timestamp.
A `date-time` with an offset can still be just outside the timestamps, such as `0001-01-01T00:00:00+01:00`, so `timestamp-of` still fails on it.

## Consequences

A date in the year 0000 that passed before is now refused, also in saved data.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
