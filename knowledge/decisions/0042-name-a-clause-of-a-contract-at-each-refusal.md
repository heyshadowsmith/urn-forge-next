# 0042: Name a clause of a contract at each refusal

Status: accepted

Date: 2026-12-24

PR: [#333](https://github.com/heyshadowsmith/urn-forge-next/pull/333)

## Context

A contract tells what a caller can meet, and its scenarios test it.
Nothing stopped a refusal that only the code knew about, and 59 places named no clause that a contract has.

## Options considered

- A person could look for such rules in review, but a review misses some, as these 59 places show.
- Naming a clause at each old place first would leave new code without a guard until then.

## Decision

Each place in the tools and in the source of URN Smith that refuses something or reports a problem names a rule or an operation of a contract.
[The clause check](../clause-check.md) runs with the lint, and fails when a place names no clause or a clause that no contract has.
No CI workflow runs it, as [decision 0032](0032-run-the-slow-checks-before-the-push.md) asks.
A list holds the places that named no clause when the check started, and no place can join it.

## Consequences

The check knows throws, exits and problem values, so a refusal in another form can still pass.
A refusal of the list with new words counts as new, so its author must then name a clause.

## Code

- [`tools/clause-check/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/cli.ts)
- [`tools/clause-check/without-clause.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/without-clause.yaml)
