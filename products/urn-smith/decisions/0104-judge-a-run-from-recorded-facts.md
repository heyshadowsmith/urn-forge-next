# 0104: Judge a run from recorded facts

Status: accepted

Date: 2026-12-25

PR: [#336](https://github.com/heyshadowsmith/urn-forge-next/pull/336)

## Context

[Record 0103](0103-decide-the-rules-of-feature-files-from-facts.md) moved the rules that text alone decides into the scenario-checking contract.
The other 14 rules need a run of the implementation, or a read of its code with the TypeScript compiler.
Their checks were stubs, and scripts that no scenario grades made each of these decisions.

## Options considered

- Checks that run code themselves would need effects, which the core of URN Smith must not have.
- Two pull requests would review the same facts and the same functions two times.
- More tests of the scripts would still leave wrong changes that no test catches.

## Decision

The scripts run the implementation and read its code, and record what they saw as facts.
Pure functions judge the facts, and `test` prints the problems that they give.
The check of each of the 14 rules, and the operation `problems-of-run`, judge facts with the same functions.

The facts give each value as YAML text, so a scenario can show what an implementation gave.
A fact that is absent tells that `test` did not run that part.

## Consequences

A change to a message about a run must also change the scenario that shows it.
The scripts that run code and read it with the TypeScript compiler still have no scenarios.
A change to this code makes the full check about a minute longer, because the mutation gate runs.

## Code

- [`products/urn-smith/src/scenarios/seen.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/seen.ts)
- [`products/urn-smith/src/scenarios/verdict.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/verdict.ts)
- [`products/urn-smith/src/scenarios/replay.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/replay.ts)
- [`products/urn-smith/src/contracts/scenario-checking.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.implementation.ts)
