# 0109: Give each command one job

Status: amended by 0124

Date: 2026-12-27

PR: [#345](https://github.com/heyshadowsmith/urn-forge-next/pull/345)

## Context

The `build`, `check` and `test` commands each did many jobs.
One answer of `test` held problems of the contract, the scenarios, the code and the waivers.
An agent had to find which one to fix first.
The `check` command also ran code of the agent, when a contract had a rule of its own.
A contract with no features folder passed `test`, so an agent could skip the scenarios and still see success.

## Options considered

- Keeping three commands with options to pick a job would hide which jobs did not run.
- Dropping verify would let an agent stop after the scenarios and skip the challenge.

## Decision

Twelve commands each do one job, and each rule that is about scenarios or code has one home:

- `check contract` reports the rules about contracts.
- `generate code`, `generate implementation-stub` and `generate scenario-stubs` write the files.
- `check scenarios`, `check coverage`, `check types`, `check purity` and `check waivers` read the files, and never run the code of the agent.
- `test scenarios` and `test inputs` run the code, and `challenge scenarios` changes it on purpose.

The `verify` command runs the nine commands that write nothing, in one order, and stops at the first that fails.
It has no checks of its own.
The words `build`, `check` and `test` alone print the usage, with no alias.

Before a command starts, it makes sure that it has what it needs, and names the command that gives it.
The new rule `scenarios-present` refuses a contract that needs scenarios and has no features folder.
The new rule `earlier-command-passes` names the command to run first, in place of the problems of that command.

When the implementation decides a rule, `check scenarios` skips the scenario, and `test scenarios` judges it.
When the function of such a rule throws, the problem gives the name of that function.

No name and no description of a command or a rule names a programming language, so another language can use the same commands.

This changes these decisions:

- [0105](0105-promise-the-commands-in-a-contract.md): the contract of the commands now promises thirteen commands in place of three.
- [0033](0033-build-a-set-of-domain-contracts-from-the-command-line.md) and [0044](0044-grade-each-core-with-scenarios.md): `generate` replaces `build`, and more than one command replaces `test`.
- [0056](0056-name-a-folder-that-build-did-not-write.md) and [0079](0079-refuse-a-built-file-that-does-not-load.md): the rules now name `generate code`.
- [0083](0083-change-more-code-in-the-mutation-gate-and-allow-reviewed-waivers.md): `check waivers` reads the form of each waiver, and a mistake there stops the challenge.
- [0104](0104-hold-rules-with-no-check-in-the-test-contract.md): the scenario-checking contract now holds 19 rules with no check.
- [0107](0107-check-the-types-of-an-implementation.md): a wrong type stops `verify`, and no longer stops the scenarios inside one command.

## Consequences

Scripts that use build, check or test must change, because these words alone print the usage.
Running each command alone is slower than verify, because each run starts URN Smith again.

## Code

- [`products/urn-smith/src/contracts/command-line.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/command-line.contract.yaml)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/command.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/command.ts)
- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/commands.ts)
