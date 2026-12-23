# 0083: Change more code in the mutation gate, and allow reviewed waivers

Status: accepted

Date: 2026-12-23

PR: [#300](https://github.com/heyshadowsmith/urn-forge-next/pull/300)

## Context

The mutation gate changed only the implementation file, so code in an imported file had no mutant.
It read only the imports with double quotes and a path that starts with `./`.
Thus, it did not see a change to a different imported file.
It never changed a logical operator, a fallback, a rounding mode, or the methods `some`, `every` and `compare`.
Thus, the gate passed scenarios that never tested a condition or a mode.

A mutant that gives the same output as the code had no way through the gate.
The human decided that new kinds of mutant join only when the gate stays within its time.

The record 0044 had the status `amended by 0071`, from [decision 0071](0071-say-that-each-problem-breaks-its-rule.md).

## Options considered

- Comment waivers: A waiver as a comment in the code, which is easy to miss in a review.
- No waivers: No waiver at all, which makes people write harder code only to pass the gate.

## Decision

The gate also makes mutants in each file that the implementation imports, except the files that `build` writes.
In an imported file, it changes only the top-level statements that are different from the base.

The gate also makes these mutants:

- `&&` and `||` turn into each other, into their left side and into their right side.
- `!a` turns into `a`, and `a ?? b` turns into `a`.
- `some` and `every` turn into each other, and `compare` changes its sign.
- The rounding mode `half-up` turns into `half-even`, and each other mode turns into `half-up`.

The gate stops at the first scenario that catches a mutant, which gives the time that the new mutants need.

A person can waive a mutant in the file `<domain>.waivers.yaml`, with the function, the change, its occurrence and a reason.
The rule `needed-waiver` refuses a waiver that matches no surviving mutant, and `well-formed-waiver` refuses an entry that is not complete.
The `test` command lists each waiver that it uses.
The gate runs a mutant that has a waiver even when its operation did not change, which adds to [decision 0066](0066-mutate-only-the-operations-that-changed.md).
This changes the choice of [decision 0044](0044-grade-each-core-with-scenarios.md) to have no waiver, and adds to the mutants of [decision 0045](0045-change-each-core-with-the-typescript-compiler.md).

## Consequences

A test run that passed before can fail, because a scenario must now catch more kinds of change.
A waiver can hide a missing scenario, so a person reviews each one.

## Code

- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/scenarios/changed.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/changed.ts)
- [`products/urn-smith/src/scenarios/mutate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutate.ts)
- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/waivers.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/waivers.ts)
