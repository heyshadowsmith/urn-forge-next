# 0116: Write a first contract as a worked example

Status: accepted

Date: 2026-12-28

PR: [#352](https://github.com/heyshadowsmith/urn-forge-next/pull/352)

## Context

An agent that has only the commands must learn the format of a contract from the errors of `check contract`.
In a trial, two agents ran `check contract` 32 and 43 times before a contract passed.
No command shows a whole contract, and no message says that a property is optional until `required-properties` names it.

## Options considered

- A blank form with no example took two agents 72 and 9 runs of the check in a trial.
- A stub that passes at once would let an agent keep an example order in its app.

## Decision

The command `generate contract-stub --out <contract folder> urn:<namespace>:<domain>` writes the first contract of a domain.
The file is a worked example: an order that gets paid, with its own rules, an operation that can refuse and a lifecycle.
Its comments list the rules of the core contract with their arguments, and tell what no message tells.
Each `description` and `intent` in it is empty, and an empty text is a problem of `check contract`.

The command never changes a file that exists.
Before it writes, it checks the name in a stub with a text in each empty place.
So a name that cannot work gives one problem, and leaves no file and no folder.

The help lists the command first, and the fix of the rule `contract-in-folder` names it.

## Consequences

A fresh stub fails check contract until someone writes each of its 28 texts.

## Code

- [`products/urn-smith/src/contract/contract-stub.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/contract-stub.ts)
- [`products/urn-smith/src/command.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/command.ts)
- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/commands.ts)
