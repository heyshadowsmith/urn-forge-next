# 0115: Let `next-command` name the command to run first

Status: accepted

Date: 2026-12-28

PR: [#351](https://github.com/heyshadowsmith/urn-forge-next/pull/351)

## Context

Each command stops when something that it needs is wrong, and its fix names the command to run first.
Until now each of these checks held the name of that command as text.
So the order of the commands was only in the code of the commands, and the contract of the command line did not describe it.
[Decision 0040](0040-map-a-lifecycle-of-verdicts-to-guarded-outputs.md) says that a lifecycle in which exactly one answer fits is a verdict, and becomes one operation.

## Options considered

- An answer for each of the eight commands would need eight more conditions, each with its own scenarios.
- Leaving the order in the shell would keep it out of the contract, where no scenario checks it.

## Decision

The contract `urn:urn-smith:command-line` has a new operation, `next-command`.
Its input is the command that someone runs, with eight facts about the files, such as `generated-files-old`.
Its answer is `run-first` with the name of the command that must come first, or `go-on` when no fact stops the command.
Each check in the shell gives the fact that it found to the function behind `next-command`.
The fix then names the command that comes back.

A file that does not load keeps the fix of its own rule, because the correction comes first there and not a command.

## Consequences

Each command still prints the same text, and only the place that picks the command to name is new.

## Code

- [`products/urn-smith/src/next-command.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/next-command.ts)
- [`products/urn-smith/src/contracts/command-line.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/command-line.contract.yaml)
- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/commands.ts)
