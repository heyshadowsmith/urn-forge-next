# 0043: Describe the contract language in a contract

Status: amended by 0084

Date: 2026-12-12

PR: [#153](https://github.com/heyshadowsmith/urn-forge-next/pull/153)

## Context

The check described the shape of a domain contract in its implementation, in `language.ts`.
But the [core contract](0017-ship-one-core-contract-in-each-set.md) already builds with the emitter.
[Decision 0034](0034-build-the-tools-with-the-public-command.md) builds the contracts of URN Forge's own tools in the folder of each tool.
The contract language is not a tool, and no user's build needs it.
[Decision 0013](0013-write-each-map-and-list-in-block-style.md) reads `none` as an empty map or list, so the rules of a map or a list apply to it.

## Options considered

- Keeping language.ts beside the contract would describe the language twice.
- Building the contract like a tool would copy it into a tool folder that no user needs.

## Decision

The contract language is the domain contract `urn:urn-forge:contract-checking`, at version 0.1.0, in `src/contract/contract-checking.contract.yaml`.
It declares each definition of a contract file, and each rule of the check.
Each value rule has a body that the emitter compiles.
The set rules have `body: none`.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: each value rule also has its check in the implementation.
The implementation of each set rule holds unless the current check finds a problem of that rule.

The contract builds like the core contract.
The emitter writes `contract-checking.gen.ts`, and the build fails when the committed file differs from what the emitter writes.
The model ratchet locks the contract in `snapshots/domain/`.
The `build` command does not copy the contract-checking files into a user's build.

The check reads the shape of each file with the generated parse of `domain-contract`.
A shape problem is a parse issue of the runtime, `urn:urn-forge:core:issue:type` or `urn:urn-forge:core:issue:unknown-key`.
Each rule of the check takes the prefix `urn:urn-forge:contract-checking:rule`, in place of the `urn:urn-forge:contract-language:rule` that earlier records name.
The word `none` is valid only where the contract-checking contract allows it.
This line replaces the last line of the decision of 0013.
The reader of contract files makes each number a decimal of the runtime, so the check and the generated code share one decimal.

[Decision 0052](0052-name-each-shape-problem-by-a-rule-of-the-core.md) names the shape problems by two rules of the core in place of the parse issues.

## Consequences

The check, the docs and the generated code read one description of the language.
Each rule of the check moves from urn:urn-forge:contract-language to urn:urn-forge:contract-checking.
A none in place of an empty map or list is a type problem, not a min-entries or min-items problem.
The set rules run the current check until each of them has a body.

## Code

- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/contract-checking.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.implementation.ts)
- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
