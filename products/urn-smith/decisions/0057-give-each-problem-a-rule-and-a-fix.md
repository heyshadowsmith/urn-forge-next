# 0057: Give each problem a rule and a fix

Status: amended by 0071

Date: 2026-12-16

PR: [#208](https://github.com/heyshadowsmith/urn-forge-next/pull/208)

## Context

[Decision 0024](0024-check-a-set-of-domain-contracts-from-the-command-line.md) makes `check` print one line for each problem, with the file, the path, the severity, the URN of the rule and the message.
The `test` command also prints a fix line after each problem of a scenario.
The `check` and `build` commands printed no fix, but each rule declares one.
A path that a command could not read printed the word `load`, not a rule URN.

## Options considered

- check, build and test print one line shape and a fix, so one parser reads all three.
- Only test prints fix lines, and check keeps one line per problem for short output.

## Decision

The `check`, `build` and `test` commands print each problem with the same lines.
The first line has the file, the path, the severity, the URN of the rule and the message.
A second line starts with `  fix:` and gives the fix of the rule.
The parse sets the fix of a problem of shape.
Each other problem gives the fix that its rule declares.

The contract-checking contract has the rule `load`.
A path that a command cannot read breaks this rule.
The problem then has a third line, which starts with `  cause:` and gives the error of the read.
The check of `load` gets the path and the error of the read, and holds when the error is empty.

The first line keeps the shape that decision 0024 gives it.

## Consequences

Every problem that a command prints names its rule and tells how to fix it.

## Code

- [`products/urn-smith/src/shell/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/cli-check.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/cli-check.test.ts)
