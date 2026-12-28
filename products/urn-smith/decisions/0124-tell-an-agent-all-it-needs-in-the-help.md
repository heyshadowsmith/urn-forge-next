# 0124: Tell an agent all it needs in the help

Status: accepted

Date: 2026-12-28

PR: [#361](https://github.com/heyshadowsmith/urn-forge-next/pull/361)

## Context

The help listed how to type each command, and nothing more.
Agents opened the help of every command at once, learned nothing from it and guessed.
The contract of the commands promised the usage text word for word in its scenarios, as [0105](0105-promise-the-commands-in-a-contract.md) decided.
So each better sentence of the help would change a promise.

The record 0105 had the status `amended by 0109`, from [decision 0109](0109-give-each-command-one-job.md).
The record 0109 had the status `amended by 0123`, from [decision 0123](0123-print-one-line-when-verify-passes.md).

## Options considered

- A full page for each command would make an agent open all of them to read the same text.
- A contract that promises the words of the help would make each better sentence a changed promise.

## Decision

`urn-smith --help` prints one page.
It has the order of the work, how to write the contract, the code and the scenarios, and a sentence for each command.
The help of one command is a short page with what the command needs, what it writes and what comes next.
A test runs the code and the scenario that the page shows.

The contract promises which commands the help tells about.
It promises no word of the help.

A wrong command line gets a text with what is wrong in it and the command to write.
The contract promises this text, because an agent acts on it.

The notes about TypeScript are in one file, and the rest of the help names no programming language.

This changes two decisions:

- [0105](0105-promise-the-commands-in-a-contract.md): `--help` and a wrong command line no longer print the usage alone.
- [0109](0109-give-each-command-one-job.md): the words `build`, `check` and `test` alone now get the text for a wrong command line.

## Consequences

A new sentence in the help needs a trial with a fresh agent, because a wrong one costs more than none.
A script that reads the usage lines from --help must read the help of one command instead.

## Code

- [`products/urn-smith/src/help.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/help.ts)
- [`products/urn-smith/src/wrong-usage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/wrong-usage.ts)
- [`products/urn-smith/src/emit/typescript/help.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/help.ts)
- [`products/urn-smith/src/contracts/command-line.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/command-line.contract.yaml)
