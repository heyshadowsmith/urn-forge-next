# 0103: Decide the rules of feature files from facts

Status: amended by 0104

Date: 2026-12-24

PR: [#335](https://github.com/heyshadowsmith/urn-forge-next/pull/335)

## Context

The scenario-checking contract names each rule of the `test` command, but only three of its checks were written.
The other rules were in scripts that no scenario grades, so a wrong change to one of them could pass all checks.

## Options considered

- Contract text as the input would make scenarios grade each change to the contract checker again.
- All rules at once would first need a design for the rules that run an implementation.
- More tests of the scripts would still leave wrong changes that no test catches.

## Decision

The rules that the text of a file alone decides are in operations of the scenario-checking contract.
They are `known-step`, `plain-number`, `covered-condition`, `covered-output`, `covered-rule` and `well-formed-waiver`.

These operations do not read a contract.
They take the facts of a domain that a scenario can name: its operations with their inputs and outputs, its definitions, its rules, and which operations are conditions or checks.
The shell makes the facts from the model, and `test` finds the problems with the same functions.

An alias in a waivers file is now read as YAML reads it, so an unknown alias makes only its own line malformed.

## Consequences

The check of each folder rule stays a stub until its own pull request writes it.
A change to a message about a feature file must also change the scenario that shows it.
A change to this code makes the full check up to a minute longer, because the mutation gate runs.

## Code

- [`products/urn-smith/src/scenarios/facts.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/facts.ts)
- [`products/urn-smith/src/scenarios/features.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/features.ts)
- [`products/urn-smith/src/contracts/scenario-checking.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.implementation.ts)
