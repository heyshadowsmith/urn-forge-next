# 0052: Name each shape problem by a rule of the core

Status: amended by 0073

Date: 2026-12-15

PR: [#196](https://github.com/heyshadowsmith/urn-forge-next/pull/196)

## Context

[Decision 0043](0043-describe-the-contract-language-in-a-contract.md) names each shape problem by a parse issue of the runtime, `urn:urn-forge:core:issue:type` or `urn:urn-forge:core:issue:unknown-key`.
A part URN has the sort `definition`, `rule` or `operation`, so `issue` breaks the pattern of a part URN.
Thus, the check could not resolve these two URNs as references.
Each rule of a contract names an operation that checks it.
But the parse of a type refuses a value of the wrong kind before the checks run.

## Options considered

- Allow a core rule whose check is none, which the parse of the runtime enforces, and only the core may use.
- Give each a check operation that always returns true, since the parse refuses the value before any check runs.

## Decision

The core contract declares two rules, `type` and `unknown-key`.
Each has `applies-to: none` and `check: none`, so no contract can use them.
No operation checks these rules, because the parse of each type refuses a value that breaks them.
A problem of shape names `urn:urn-forge:core:rule:type` or `urn:urn-forge:core:rule:unknown-key`.
This line replaces the line of decision 0043 that names the parse issues.
In each contract other than the core, the rule `parse-rule-in-core` refuses `none` in `applies-to` or `check`.

## Consequences

Each URN that a problem of shape names is a rule that check can resolve, like every other rule.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
