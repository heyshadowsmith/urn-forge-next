# 0131: Refuse only a change that an input can show

Status: accepted

Date: 2026-12-30

PR: [#368](https://github.com/heyshadowsmith/urn-forge-next/pull/368)

## Context

By [decision 0083](0083-change-more-code-in-the-mutation-gate-and-allow-reviewed-waivers.md) each change that no scenario catches is a problem, unless a waiver names it.
In five of the seven trial apps, `challenge scenarios` refused right code for a change that no input can show.
Some of those changes did not even fit the types, such as a test for a missing date that the code needs.
The gate also missed real edges, because its random inputs seldom hold the exact number that the code compares with.

## Options considered

- A waiver for each such change would make a person review changes that make no difference.

## Decision

`challenge scenarios` refuses a change that no scenario catches only when an input gives a different answer.
When each input gives the same answer, the command prints a note with the change, and passes.
It still refuses the change when it made fewer than 20 inputs, unless they are all the values of the type.
It also refuses the change when the inputs take too long.

The gate now puts the numbers of the code, and the numbers one step to each side, into the inputs of the scenarios.
It leaves out a change that `check types` would refuse when no input gives a different answer.
`slice(0, 4)`, the year of a date, has only one change.

Waivers stay, for a change that an input shows but that the contract does not care about.

## Consequences

A gap that needs an input the gate never makes now passes with a note.

## Code

- [`products/urn-smith/src/scenarios/mutant-jobs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutant-jobs.ts)
- [`products/urn-smith/src/scenarios/mutate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutate.ts)
- [`products/urn-smith/src/value-generator/code-inputs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/code-inputs.ts)
- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/run.ts)
