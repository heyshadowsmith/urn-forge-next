# 0093: Name the reason of a refusal

Status: accepted

Date: 2026-12-23

PR: [#319](https://github.com/heyshadowsmith/urn-forge-next/pull/319)

## Context

[Decision 0047](0047-expect-a-run-to-fail.md) adds the step `Then the run fails`, which passes for each `Failure` that an operation throws on purpose.
An operation can refuse for more than one reason, such as a negative number and a number that is too large.
No step could tell the two apart, so an implementation that refused for the wrong reason passed.

Three judges that knew no plan compared four wordings of a new step.
All three put `with the reason` first, because it names the field that the test compares.
All three also said that they would type `with` from memory.

## Options considered

- Then the run fails with the reason "It is negative" names the field that the test compares.
- Then the run fails because "It is negative" reads naturally, but it can look like a comment.
- Then the run fails with "It is negative" is the easiest to guess, but does not say what the text is.

## Decision

A feature file has an eighth step, `Then the run fails with the reason "<reason>"`.
It passes when `Then the run fails` passes and the `reason` of the `Failure` is exactly the given text.
For a different reason, the scenario breaks `passing-scenario`, and the problem gives the reason of the `Failure`.

A step that starts with `Then the run fails` and has a different ending breaks `known-step`.
Its fix gives the two correct steps, so an author who types `with` or `because` finds the correct one.

## Consequences

Then the run fails still passes for each reason, so no existing scenario changes.
A change to the text of a reason fails each scenario that names it.

## Code

- [`products/urn-smith/src/scenarios/read.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/read.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
