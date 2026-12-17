# 0063: Limit each mutant to three times the unchanged run

Status: accepted

Date: 2026-12-17

PR: [#232](https://github.com/heyshadowsmith/urn-forge-next/pull/232)

## Context

[Decision 0048](0048-give-each-mutant-a-time-limit.md) stops each mutant after ten times the run of the same scenarios against the unchanged core, with a minimum of 2 seconds.
Because `test` runs each core in a sandbox, the unchanged run of the core lasts about 700 milliseconds.
As a result, the gate waits about 7 seconds before it catches a mutant that loops forever.
The mutation gate of the core has 6 such mutants, so it waits about 42 seconds of its 60 seconds in total.
The slowest mutant of the core that ends runs for about 820 milliseconds.

## Options considered

- Three times the unchanged run, at least 2 s, waits 2.5 times the slowest mutant that ends.

## Decision

The time limit of a mutant is three times the run of the same scenarios against the unchanged core, with a minimum of 2 seconds.
The other parts of decision 0048 do not change.
A mutant that runs longer than its limit, or stops its worker, counts as caught.

## Consequences

The mutation gate of the core runs in about half the time.

## Code

- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
