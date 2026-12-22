# 0082: Ask for a scenario that each rule refuses

Status: accepted

Date: 2026-12-22

PR: [#296](https://github.com/heyshadowsmith/urn-forge-next/pull/296)

## Context

A contract can declare a rule of its own, and an operation checks it.
[Decision 0044](0044-grade-each-core-with-scenarios.md) keeps the checks of rules out of the stubs and out of the coverage.
Thus, no command said that a rule had no scenario, and six rules of the examples had none.
A value that met a check that was not written yet looked like a value that breaks the rule.

## Options considered

- A scenario that each rule refuses, which build writes, so that each rule shows a value that breaks it.

## Decision

The rule `covered-rule` refuses each rule of a contract that no scenario breaks.
A scenario covers the rule when it expects that the rule refuses a value or an input, or that the check of the rule gives false.

The `build` command writes this scenario when the check of the rule has no feature file yet, with a value that the rule refuses when it finds one.

A value that needs a check that is not written yet gets an issue that names the check.
The `check` command skips a scenario with such a value, and `test` reports the implementation of the check.

## Consequences

A contract with a features folder and a rule that no scenario breaks now fails check.
Each rule shows a value that breaks it, so a person can see what it refuses.
An agent learns that a check is missing, and does not change a correct scenario.

## Code

- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
