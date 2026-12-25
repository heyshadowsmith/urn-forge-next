# 0044: Let scripts decide without a contract

Status: accepted

Date: 2026-12-25

PR: [#338](https://github.com/heyshadowsmith/urn-forge-next/pull/338)

## Context

[Decision 0043](0043-stop-new-decisions-in-the-scripts.md) made the clause check count each decision in a script.
A new decision had to move into an operation of a contract, or a person had to review it.
But most code of a script only tells how a product works inside.

## Options considered

- The count could stay with a higher limit, but the next new choice would meet the same wall.
- The count could only warn, but a warning that asks for no work is soon ignored.
- Contracts could hold all inner code, but then nobody can see which part is the promise.

## Decision

A contract holds what URN Smith promises to the people who use it.
Code that only tells how it works inside needs no contract, and ordinary tests cover it.
Thus, [the clause check](../clause-check.md) no longer counts decisions, and the list of decisions is gone.
The check of [decision 0042](0042-name-a-clause-of-a-contract-at-each-refusal.md) stays: each refusal names a clause of a contract.

## Consequences

The lint no longer warns when logic piles up in a script, so a person must see it in review.
Each refusal must still name a clause of a contract, or be in the list of known exceptions.
The rules that already moved into contracts stay there.

## Code

- [`tools/clause-check/clause-check.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/clause-check.contract.yaml)
- [`tools/clause-check/check.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/check.ts)
