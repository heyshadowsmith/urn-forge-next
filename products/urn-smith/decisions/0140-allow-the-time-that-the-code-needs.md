# 0140: Allow the time that the code needs

Status: accepted

Date: 2027-01-02

PR: [#395](https://github.com/heyshadowsmith/urn-smith/pull/395)

## Context

This record amends [decision 0131](0131-refuse-only-a-change-that-an-input-can-show.md).
When no scenario catches a change, `challenge scenarios` compares the code with the changed code on many inputs.
It had 5 seconds for that, and the same 5 seconds also paid for making the inputs.
In a trial app, 16 of 36 comparisons took too long.
Each of them was a problem with no input to write a scenario for.

## Options considered

- A longer fixed limit would still refuse correct code on a slower computer.

## Decision

The command makes the inputs first, in a step of its own, with at most 10 seconds for each operation.
`test inputs` gives each operation the same time.

Then it compares.
The limit is three times what the unchanged code took for the same inputs, and at least 5 seconds.

When the inputs take too long, the change is still a problem, and the command does not make them again.
A change that never ends is still a problem too.

## Consequences

A change that never ends takes longer to refuse when the code itself is slow.

## Code

- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/shell/run.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/judge.ts)
