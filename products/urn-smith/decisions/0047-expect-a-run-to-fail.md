# 0047: Expect a run to fail

Status: amended by 0084

Date: 2026-12-13

PR: [#172](https://github.com/heyshadowsmith/urn-forge-next/pull/172)

## Context

[Decision 0044](0044-grade-each-core-with-scenarios.md) gives a feature file five steps, and its property run fails when the core throws.
Some operations fail on purpose for some inputs.
The core primitive `div` fails for a divisor of 0, and `matches` fails for a regex that it cannot read.
No step can say that a run fails, so no scenario can check such a branch.
The property run also reports each failure as a bug.

A scenario also gives its input as YAML.
Some inputs have no schema of their own, such as the core definition `pair` with `t: decimal`.
The core receives each YAML number in such an input as a JavaScript number.

## Options considered

- An input rule for a failure like a bad regex must call the primitive it guards, so it loops.
- Skipping failures for the core alone leaves its failing branches with no scenario to catch a mutant.
- A step that names the failing operation repeats the URN of its When step.
- Quoting each decimal of an input with no schema makes a scenario unlike the YAML of a contract.

## Decision

A feature file has a sixth step, `Then the run fails`, which follows only `When I run "<operation>" with:`.
A run fails when the core throws a `Failure` that names the operation of the When step and holds no rule issue.

| Gate | A failure in the name of the operation |
| --- | --- |
| A scenario that expects the run to fail | Passes. An output gives `scenario-failed`, a `Failure` with rule issues gives `contract-violation`, and a different error gives `core-threw`. |
| A scenario that expects an output | Gives `core-threw`, as before. |
| The property run | Counts as an answer, so it is not `property-failed`. |
| A compiled body | Passes a scenario that expects the run to fail when the body throws a `Failure` with no rule issue. An output gives `body-disagrees`. |

[Decision 0084](0084-keep-implementation-out-of-contracts.md) removes the row of the compiled body.
[Decision 0093](0093-name-the-reason-of-a-refusal.md) adds a step that also names the reason of the failure.

When the input of an operation has no schema of its own, the scenario run reads each YAML number in it as a decimal.

## Consequences

A core may fail in its own name for an input, and the property run no longer reports it.
A failure in the name of another operation still counts as a throw, so a core cannot hide behind it.
A YAML number in an input with no schema keeps only the digits that a JavaScript number holds.

## Code

- [`products/urn-smith/src/scenarios/read.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/read.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/failures.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/failures.test.ts)
- [`products/urn-smith/fixtures/failures/split.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/fixtures/failures/split.contract.yaml)
