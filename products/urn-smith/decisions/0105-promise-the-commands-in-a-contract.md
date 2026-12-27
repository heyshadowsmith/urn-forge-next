# 0105: Promise the commands in a contract

Status: amended by 0109

Date: 2026-12-26

PR: [#341](https://github.com/heyshadowsmith/urn-forge-next/pull/341)

## Context

Each user starts with the `build`, `check` and `test` commands, but no contract named them.
Only the docs told which options a command takes, how it ends and how it prints a problem.
A command also read an unknown or misplaced option as a file, so `build --out --strict` wrote into a folder named `--strict`.
The generated code gives each program its answers, such as the result of a parse, and only some tests held the shapes of these answers.

## Options considered

- Leaving the promise in the docs would let a change break scripts with no failed check.
- Describing how the commands work would make the contract grow with each inner change.
- Putting the answers in core would mean new shapes, since a contract cannot tell ok true from false.

## Decision

The contract `urn:urn-smith:command-line` promises the options of each command, its exit code, the effect of `--strict` and the form of a printed problem.
It does not tell how a command does its work.

A word that starts with `--` is an option, and never a file, a folder or a Git ref.
An unknown or misplaced option prints the usage and exits with 2.
`--help`, alone or after a command, prints the usage and exits with 0.

Tests hold the exact shape of a good result, a bad result and a failed run of the generated code.

## Consequences

A change to an option, an exit code or a printed problem must also change the contract.
A file whose name starts with -- must now be written with ./ before it.
The shapes of the answers are held by tests, so no contract names them.

## Code

- [`products/urn-smith/src/contracts/command-line.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/command-line.contract.yaml)
- [`products/urn-smith/src/command.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/command.ts)
- [`products/urn-smith/src/shell/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
