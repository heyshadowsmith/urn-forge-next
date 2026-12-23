# 0092: Report each broken rule and let a refusal through

Status: accepted

Date: 2026-12-23

PR: [#318](https://github.com/heyshadowsmith/urn-forge-next/pull/318)

## Context

The parse of a definition stopped at the first of its rules that broke.
Thus, `Then the value is refused by` passed for the first broken rule only, and the order of the rules decided which true scenarios passed.

An implementation can call a different operation, and that operation can refuse the input.
The `Failure` then names the operation that refused, so `Then the run fails` did not pass, although the run failed on purpose.

## Options considered

- Give each rule that the value breaks, and accept a refusal only from an operation that the implementation called.
- Accept a Failure in the name of any operation, also one that the implementation never called.
- Make each implementation catch a refusal and throw it again in its own name.

## Decision

A scenario that says something true now passes, whichever rule or operation refused.

The parse runs each rule of a definition when the parts of the value have no errors, and gives an issue for each broken rule.
A missing required property counts as an error of a part.

The sandbox notes each `Failure` that comes out of a member of an implementation.
`Then the run fails` and the property run accept a `Failure` with no rule issue when the operation that it names is the operation of the run, or is one that the sandbox noted for it.
The sandbox notes no `Failure` of the core operations.

## Consequences

A division by 0 and a wrong operation name still fail the scenario and the property run.
A refusal counts only when the operation is called as a generated function or through implementation.

## Code

- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/scenarios/sandbox.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/sandbox.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
