# 0043: Stop new decisions in the scripts

Status: superseded by 0044

Date: 2026-12-24

PR: [#334](https://github.com/heyshadowsmith/urn-forge-next/pull/334)

## Context

The mutation gate grades each implementation and the files that it uses to decide.
The other files of the tools and of URN Smith also decide what a caller sees, and no scenario must test them.
Nothing stopped new logic in these files.

## Options considered

- A person could look for new logic in review, but 3207 old decisions show how much a review misses.
- Moving all old logic into contracts first would leave new code without a guard until then.
- The check could compare the code of each decision, but then a new variable name would also fail.

## Decision

[The clause check](../clause-check.md) counts the decisions in each file that the mutation gate does not grade.
A list holds the number of decisions that each file can have.
The check fails when a file has more, and when the sum of the list is higher than where the branch started.
It runs with the lint, and no CI workflow runs it, as [decision 0032](0032-run-the-slow-checks-before-the-push.md) asks.

## Consequences

The check counts decisions, so a script can still swap an old decision for a new one.
A decision can stay in a script when a person reviews it and the list gives the reason.
The 3207 decisions of today stay in the list until a later change moves them into contracts.

## Code

- [`tools/clause-check/decisions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/decisions.ts)
- [`tools/clause-check/decisions.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/decisions.yaml)
