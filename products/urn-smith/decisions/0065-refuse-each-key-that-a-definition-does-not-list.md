# 0065: Refuse each key that a definition does not list

Status: amended by 0073

Date: 2026-12-19

PR: [#261](https://github.com/heyshadowsmith/urn-forge-next/pull/261)

## Context

[Decision 0006](0006-describe-each-domain-in-a-domain-contract.md) gave each contract the `callers` setting in the `compatibility` field, with the values `refuse-unknown` and `ignore-unknown`.
`ignore-unknown` dropped a key that a definition did not list, and `refuse-unknown` refused it.
No contract of the product, the tools or the examples used `ignore-unknown`, and only a test fixture did.
Readers took `callers: refuse-unknown` to mean that the callers refuse something.

## Options considered

- Refusing each unknown key catches a typo or a stale field where it enters.
- Renaming callers to unknown-keys kept a choice that no contract used.
- A caller that sends new fields uses a new version of the contract, not a lenient parse.

## Decision

Each object refuses a key that its definition does not list, with the rule `urn:urn-smith:core:rule:unknown-key`.
The header of a contract has no `compatibility` field, so the header of an older contract with that field names the same rule.
The runtime function `object` has no `callers` parameter, and the model of a contract has no `callers` field.
The reference evaluator also refuses each unknown key.

## Consequences

A contract with a compatibility setting is refused until the two lines are removed.
No contract can ignore unknown keys without a new setting.
An implementation cannot return a field that the contract does not name.
A writer of a contract has one less setting to learn and get wrong.

## Code

- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/emit/typescript/definitions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/definitions.ts)
