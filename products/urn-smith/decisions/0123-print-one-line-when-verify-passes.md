# 0123: Print one line when verify passes

Status: accepted

Date: 2026-12-28

PR: [#360](https://github.com/heyshadowsmith/urn-forge-next/pull/360)

## Context

Each command printed nothing when all was well, as [0109](0109-give-each-command-one-job.md) decided for the commands with one job.
After a commit, `challenge scenarios` has no change to try, and `verify` passed without a challenge of the code.
A command that writes stubs also printed nothing when each file was there already.

## Options considered

- Printing nothing when all passes would leave an agent unsure if its code was tried.
- A line from every command that passes would add noise and break more scripts.

## Decision

When `verify` passes, it prints one line with the number of contracts, operations, scenarios and changes that it tried.
When the code of each domain is the same as in the base, the line says so and names the `--base` option.
Each other check, test and challenge still prints nothing when it passes.

Each command that writes stubs prints a line that starts with `kept` for the files that it leaves as they are.
The line says what to do to get a new stub, or which command finds an operation that the file does not have.

The generated file tells what an implementation can use, above the interface that the implementation has.
The stub of the implementation does not hold these notes, because a project can refuse comments in the files of an agent.

This changes [0109](0109-give-each-command-one-job.md): `verify` now prints a line of its own.

## Consequences

A script that expects no output from verify must read the exit code instead.
A second run of a stub command now prints a line for the files that it leaves as they are.

## Code

- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/commands.ts)
- [`products/urn-smith/src/shell/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/stubs.ts)
- [`products/urn-smith/src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
