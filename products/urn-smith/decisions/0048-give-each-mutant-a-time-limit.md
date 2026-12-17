# 0048: Give each mutant a time limit

Status: superseded by 0063

Date: 2026-12-13

PR: [#175](https://github.com/heyshadowsmith/urn-forge-next/pull/175)

## Context

[Decision 0044](0044-grade-each-core-with-scenarios.md) adds a mutation gate, and [decision 0045](0045-change-each-core-with-the-typescript-compiler.md) decides which changes the mutator makes.
A change can make a core run forever, such as `index += 1` to `index += 0` in a loop.
The gate ran each mutant in the thread of the gate, so such a mutant stopped the gate.

## Options considered

- With no limit, a mutant that loops forever stops the mutation gate, and no line reports why.
- Never mutating the step of a for loop leaves every other loop of a core able to hang the gate.
- A fixed limit counts a mutant of a slow core as caught, or waits long for a fast one.
- A deadline check written into each loop of a mutant misses a loop in a call that it cannot rewrite.

## Decision

The gate runs each mutant in a worker thread.
Before the first mutant of a scope, the worker runs the scenarios of that scope against the unchanged core.
The gate measures the time of this run.
The time limit of a mutant is ten times that time, and at least 2 seconds.
A mutant that runs longer than its limit counts as caught, and the gate stops its worker and starts a new one.
When the worker of a mutant throws an error or exits, the mutant also counts as caught.

## Consequences

A mutant that never ends counts as caught, so the gate always finishes.
Each mutant runs in a worker thread, and a worker that runs past the limit is stopped and replaced.
A mutant that only makes a core ten times slower counts as caught, as a slow answer is a wrong one.

## Code

- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/mutant-worker.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutant-worker.ts)
- [`products/urn-smith/src/scenarios/mutation.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutation.test.ts)
