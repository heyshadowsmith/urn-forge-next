# 0133: Give only the facts of a value that does not fit

Status: accepted

Date: 2026-12-30

PR: [#370](https://github.com/heyshadowsmith/urn-forge-next/pull/370)

## Context

By [decision 0102](0102-tell-the-one-change-that-fixes-each-problem.md) the fix of each problem tells one change.
When a function decides the rule, the fix of `step-value-fits-type` told to change that function first.
Four times in four apps, the message told the agent to change right code.

## Options considered

- To name the scenario first would still guess, and would be wrong when the code is at fault.
- A softer fix line would still send an agent to one of the two places by chance.

## Decision

A problem of `step-value-fits-type` has no `fix:` line, because the implementation or the scenario can be wrong.
It gives the cause.
When a function of the implementation decides the rule, a `decided by:` line names that function.
When the value goes to the check of a rule, the message says that the check never gets a value that breaks the rule.

Decision 0102 still holds for each other problem.

## Consequences

The reader must compare the value with the contract to know which side is wrong.
A reader with a plain typing error no longer sees the change to make.

## Code

- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/judge.ts)
- [`products/urn-smith/src/contract/problem-lines.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/problem-lines.ts)
