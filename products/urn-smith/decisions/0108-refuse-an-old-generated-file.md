# 0108: Refuse an old generated file

Status: accepted

Date: 2026-12-27

PR: [#344](https://github.com/heyshadowsmith/urn-forge-next/pull/344)

## Context

An author can change a contract and its examples, and forget to run `build` again.
Then `check` and `test` compared the new examples with the old generated files.
A new required property gave 24 problems at correct examples, and no problem told the author to build.

The fix of a missing file also named only one contract.
Thus, the command that it gave failed for a contract that uses another.

## Options considered

- A date or a hash in each file would need a new format, and an edited file could still pass.
- Building inside check would change files in a command that must only read them.

## Decision

The `check` and `test` commands make the text of each generated file from the contract, and compare it with the file.
They compare the files of the contract and of each contract that it uses, and the files that `build` copies.
When a file is not the same, they report one problem under the rule `generated-files-current`, and run no value check or scenario of that contract.
Each contract gets its own answer, so an old file of one contract does not stop another that does not use it.

The fix gives a `build` command with each path that the person gave to `check` or `test`.

The rules `built-files-present` and `built-files-load` are now `generated-files-present` and `generated-files-load`, so the three rules use one word.
This changes a name in decisions [0079](0079-refuse-a-built-file-that-does-not-load.md) and [0096](0096-ship-the-time-zone-data-with-the-core.md), and in [0070](0070-name-each-rule-by-the-requirement-it-states.md), which gave the names.
When a folder lacks the time zone data that a domain needs, the rule is now `generated-files-current`, because the file is there with other text.

## Consequences

An old file can no longer make a correct example look wrong.

## Code

- [`products/urn-smith/src/shell/generated-files.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/generated-files.ts)
- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/run.ts)
- [`products/urn-smith/src/emit/typescript/plan.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/plan.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
