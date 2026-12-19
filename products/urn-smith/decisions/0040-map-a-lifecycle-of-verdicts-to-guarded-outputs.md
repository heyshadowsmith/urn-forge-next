# 0040: Map a lifecycle of verdicts to guarded outputs

Status: amended by 0064

Date: 2026-12-11

PR: [#142](https://github.com/heyshadowsmith/urn-forge-next/pull/142)

## Context

[Decision 0036](0036-move-a-tool-contract-to-a-domain-contract.md) maps each transition of a capability contract to an operation whose outputs say refused or done.
The linter contract is the first contract with a lifecycle to move.
Its three transitions, `skip`, `pass` and `flag`, all start from `received`, and exactly one of them applies to each file.
Its end states are verdicts, not the results of commands that can fail.

The linter is in the product, in the `src/lint` folder.
Its only caller is the `local/no-comments` ESLint rule of the repository.

## Options considered

- An operation for each transition, with refused and done outputs as decision 0036 says, would let a caller try each one and would not give each file exactly one verdict.
- A status text next to the findings would need rules again to tie the status to the findings.
- Editing 0036 in place would change what a merged record decided.

## Decision

This record extends the mapping of decision 0036.
Decision 0036 stays accepted.

When every transition of a lifecycle starts from its initial state, and exactly one of them applies, the lifecycle is a verdict.
A verdict becomes one operation with one guarded output for each end state.
The precondition of each transition becomes the guard of its output.
The guards run in order, and the guard of the last output is `otherwise`.
When the states follow each other, or a command can fail, each transition becomes an operation as decision 0036 says.

The linter moves to the folder of its only caller, `tools/eslint-plugin-no-comments`, as the tool contract `urn:urn-forge:no-comments`.
Its `lint` operation has the outputs `skipped`, `flagged` with the findings, and `clean`.

## Consequences

The lint operation gives each file exactly one of skipped, flagged and clean, and its old invariants hold by construction.
Each later move sorts each lifecycle into one operation with guarded outputs or one operation for each transition.
The guard and the value of an output call the same hand code, so the hand code keeps its last result to parse a file once.
The linter leaves the product, since its only caller is the ESLint rule of the repository.

## Code

- [`tools/eslint-plugin-no-comments/no-comments.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/no-comments.contract.yaml)
- [`tools/eslint-plugin-no-comments/no-comments.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/no-comments.implementation.ts)
- [`tools/eslint-plugin-no-comments/comments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/comments.ts)
- [`tools/eslint-plugin-no-comments/no-comments.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/no-comments.test.ts)
