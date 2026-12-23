# 0080: Expect an output with no value in a scenario

Status: amended by 0084

Date: 2026-12-22

PR: [#294](https://github.com/heyshadowsmith/urn-forge-next/pull/294)

## Context

An operation can refuse its input with an output that holds no value, such as `refused`.
[Decision 0044](0044-grade-each-core-with-scenarios.md) asks for a scenario only for each output with a value.
A scenario could expect an output with no value only with a doc string that was not empty, and `test` ignored the text in it.
The `build` command wrote no scenario for such an output, and `check` did not report that it had none.
Thus, an incorrect guard could give the refusal at the incorrect time, and no command showed it without such a scenario.

## Options considered

- A step with no doc string for an output with no value, which check and build then ask for.
- The old step with a doc string that test ignores, so a reader trusts text that checks nothing.
- A warning for an output with no value and no scenario, so a script can miss the gap.

## Decision

The step `Then the output is "<output>"`, with no colon and no doc string, expects an output with no value.
The step `Then the output is "<output>":`, with a doc string, expects an output with a value.
The rule `scenario-shape` refuses the step that does not fit the output in the contract.

The `build` command writes a scenario for each output of an operation, with or without a value.
The rule `covered-output` refuses each output that no scenario expects, when the body of the operation is `none`.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: no operation has a body, so this applies to each operation.
The checks of rules stay outside both, as before.
[Decision 0082](0082-ask-for-a-scenario-that-each-rule-refuses.md) changes this: each rule needs a scenario that it refuses.

## Consequences

A contract that passed check now fails it until each output with no value has a scenario.
A scenario with a doc string for an output with no value must drop the colon and the doc string.
Each condition that picks an output with no value now has a scenario that shows it.

## Code

- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/scenarios/read.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/read.ts)
- [`products/urn-smith/src/scenarios/folder.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/folder.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
