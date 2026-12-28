# 0122: Show an input for each change that no scenario catches

Status: accepted

Date: 2026-12-28

PR: [#359](https://github.com/heyshadowsmith/urn-forge-next/pull/359)

## Context

[Decision 0083](0083-change-more-code-in-the-mutation-gate-and-allow-reviewed-waivers.md) lets a person waive a change that no scenario can catch.
In two trials, `challenge scenarios` listed such changes, and no message told the agent which ones they were.
Both agents wrote code that was harder to read, and scenarios that said nothing about the shop.

The record 0083 had the status `amended by 0109`, from [decision 0109](0109-give-each-command-one-job.md).

## Options considered

- Offering a waiver in the message would hide a missing scenario in half of the cases.
- Showing the answer of the code would make an agent copy an answer that can be wrong.
- Dropping each change that 200 inputs do not catch would hide real gaps in the scenarios.

## Decision

The gate leaves out the changes that cannot matter in two exact forms:

- In the larger or the smaller of two values, it leaves out the change that only chooses between two equal values.
- An order for a sort has one change, to its opposite.

For each change that no scenario catches, the gate runs the code and the changed code on as many as 200 inputs from the contract.
When an input gives two answers, the message shows the shortest one and names the operation.
When each input gives the same answer, the message says so, and that the line may do more than the contract asks.
The message never shows the answer of the code, because the code can be wrong.
No message offers a waiver.
In the trial, a scenario could catch 6 of the 12 changes that a waiver would hide.

This amends decision 0083.

## Consequences

A sort now has one change, so a scenario that tests its ties is no longer asked for.

## Code

- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/judge.ts)
- [`products/urn-smith/src/scenarios/mutant-jobs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutant-jobs.ts)
- [`products/urn-smith/src/scenarios/mutate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutate.ts)
- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/run.ts)
