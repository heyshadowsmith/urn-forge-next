# 0104: Hold rules with no check in the test contract

Status: amended by 0107

Date: 2026-12-26

PR: [#340](https://github.com/heyshadowsmith/urn-forge-next/pull/340)

## Context

The scenario-checking contract names each rule of the `test` command.
14 of these rules need the files of a domain folder or a run of the implementation.
The contract named an operation as the check of each one, but each operation only failed with `is not written yet`.
The `test` command enforces these rules in code that no contract describes.
[Decision 0052](0052-name-each-shape-problem-by-a-rule-of-the-core.md) lets only the core contract hold a rule with no check.

## Options considered

- Writing all 14 checks would need operations that run code, which a contract cannot do.
- Leaving the pretend checks would keep a claim in the contract that is not true.
- Moving the 14 rules to the docs would leave the reasons that test fails in no contract.

## Decision

The scenario-checking contract holds the 14 rules with `applies-to: none` and `check: none`.
Their 14 operations, and the definitions `domain-folder` and `folder-check-input`, are gone.
The rule `parse-rule-in-core` permits such a rule in the core contract and in the scenario-checking contract, and in no other contract.
This line replaces the plan of [decision 0103](0103-decide-the-rules-of-feature-files-from-facts.md) to write each of these checks.

## Consequences

URN Smith's own contract gets an exception that the contracts of users do not get.
No scenario grades these 14 rules, so only ordinary tests protect them.
The names and messages of the 14 rules stay the same, so test prints the same problems.

## Code

- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
