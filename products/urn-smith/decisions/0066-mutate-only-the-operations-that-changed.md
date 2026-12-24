# 0066: Mutate only the operations that changed

Status: accepted

Date: 2026-12-19

PR: [#265](https://github.com/heyshadowsmith/urn-forge-next/pull/265)

## Context

[Decision 0044](0044-grade-each-core-with-scenarios.md) runs the mutation gate on each operation of a domain at each `test`.
The person who owns the repository wants faster local checks with the same guarantees, so the team can move faster.
That person also wants mutation testing only on new commits, so that the tests get better.
On a machine with four cores, the tests took 766 seconds, and the mutation gate of `prisk` alone took 587 seconds for 1034 mutants.

## Options considered

- Mutating every operation at each run kept the gate of prisk alone near ten minutes.
- Mutating only the changed lines would skip the unchanged code of a changed operation.
- Sampling a share of the mutants would let a weak scenario pass by chance.
- Running the full gate only in CI needs a slow CI job, which decision 0032 removed.

## Decision

The mutation gate of `urn-smith test` makes mutants only in the operations that changed since a base.
`urn-smith test [--base <ref>] <file or folder>...` gets the base as a Git ref.
Without `--base`, the base is `HEAD`, so the gate mutates only the changes that are not committed.

An operation counts as changed when one of these parts is different from its copy at the base:

- Its property in the `implementation` object.
- Its `When I run` scenarios, apart from their line numbers.
- Its entry in the `operations` key of the contract.

Each operation counts as changed when Git cannot read the implementation or the contract at the base.
Each operation also counts as changed when an import of the implementation is different at the base.
The same rule applies when the contract has a change that is not in `operations`, or when a scenario that does not start with `When I run` changed.
The gate skips the `<domain>.gen.ts` file of the domain as an import, but it follows the imports of that file.
When a mutant is in a top-level statement other than the `implementation` object, it runs only when that statement changed, or when each operation counts as changed.

The scenarios, the coverage and the property run continue to check each operation at each `test`.
The tests of the repository use the merge base of `HEAD` and `origin/main` as the base.

## Consequences

The tests of a branch run in about four minutes, not about thirteen.
A weak scenario of an unchanged operation surfaces only when that operation changes.
Without a base, test grades only the work that is not committed yet.
A change to an import or a check scenario still mutates every operation of the domain.

## Code

- [`products/urn-smith/src/scenarios/changed.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/changed.ts)
- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/run.ts)
- [`products/urn-smith/src/shell/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
- [`products/urn-smith/src/scenarios/run.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.test.ts)
