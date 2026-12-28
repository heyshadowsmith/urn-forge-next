# 0084: Keep implementation out of contracts

Status: amended by 0118

Date: 2026-12-23

PR: [#308](https://github.com/heyshadowsmith/urn-forge-next/pull/308)

## Context

[Decision 0001](0001-govern-capabilities-through-contracts.md) compiles a contract into the boundaries, the stubs and the tests, and an agent writes the implementation.
[Decision 0012](0012-give-each-operation-ordered-outputs.md) let an operation hold a `body`, and [decision 0030](0030-compile-each-body-and-leave-the-rest-to-hand-code.md) compiles each body to TypeScript.
Thus a contract could hold implementation, in a language that URN Smith had to define, check, compile and evaluate.
Each kind of logic that a body could not state asked for a new construct or a new core operation.
After [decision 0081](0081-name-an-operation-in-each-guard.md) and [decision 0082](0082-ask-for-a-scenario-that-each-rule-refuses.md), only the core contract and some test fixtures still used a body.

These records had a different status before this one:

| Records | Status before |
| --- | --- |
| 0038, 0049, 0051 | `amended by 0064` |
| 0030 | `amended by 0069` |
| 0019, 0033 | `amended by 0070` |
| 0039, 0047 | `amended by 0072` |
| 0025, 0036, 0043 | `amended by 0073` |
| 0044 | `amended by 0083` |

## Options considered

- Bodies with a frozen language would still leave two places for logic, and each gap would ask to thaw it.
- Bodies for yes-or-no checks alone would keep the whole expression language for a few places.
- Bodies with the planned additions would make the contract language a programming language.

## Decision

A contract holds no implementation.
An operation has no `body` key, and the implementation computes each operation.
The check refuses a `body` under `known-key`, and its fix points to the implementation.
URN Smith generates the types, the checks of the data, the stubs and the tests, and never the logic of an operation.

An operation with an output that holds a value is a member of the `<Domain>Implementation` interface.
An operation whose outputs hold no value has no member, because the operations in its `when` select its answer.
The check of a rule is an operation of the implementation, and URN Smith ships the checks of the standard rules.

The core contract holds the standard rules, their checks, and the operations that an implementation cannot write in the pure subset.
These operations are `sha256`, `case-fold` and the six time operations.
A definition has no function type.

The property run and the mutation gate grade each operation that the implementation computes.
A request to put logic in a contract is a request to change this record.

## Consequences

A contract no longer holds the exact formula of a value, so its description and its scenarios must state it.
Code and a scenario that are wrong in the same way pass, so a person must still review the scenarios.
Each target language needs its own implementation, and the same scenarios grade each one.
A contract with a body now fails check until its logic moves to the implementation.

## Code

- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/contract/types.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/types.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/value-generator/reference-evaluator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/reference-evaluator.ts)
