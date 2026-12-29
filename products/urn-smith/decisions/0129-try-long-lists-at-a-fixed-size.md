# 0129: Try long lists at a fixed size

Status: accepted

Date: 2026-12-29

PR: [#366](https://github.com/heyshadowsmith/urn-forge-next/pull/366)

## Context

By [decision 0120](0120-show-each-problem-one-time-in-one-run.md) `test inputs` has a time budget for each operation.
In the trial apps the command spent most of that time on inputs, not on the code that it tests.
It searched the good values of a type again for each operation, and it built a list of 100,001 items for a limit of 100,000.
The domains of a folder shared one clock, so a slow domain made the command name operations of another domain.

## Options considered

- Trying each list at its full limit would spend the whole time budget on one list.

## Decision

The commands try a list or a map with at most 1,000 items, unless a rule asks for more.
They keep the good texts of a type for the whole run, and use each of its patterns to find them.

`test inputs` runs one domain after another, so each operation has its own time.
When the inputs spend the time budget, the problem names the type that took at least half of the time.
The command then runs the code on the inputs that it made, so the other problems show in the same run.
An `input:` line shows at most 500 characters.

## Consequences

No command tries a list at a limit above 1,000 items, so only a scenario can test that limit.

## Code

- [`products/urn-smith/src/value-generator/value-generator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/value-generator.ts)
- [`products/urn-smith/src/value-generator/budget.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/budget.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/judge.ts)
- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/commands.ts)
