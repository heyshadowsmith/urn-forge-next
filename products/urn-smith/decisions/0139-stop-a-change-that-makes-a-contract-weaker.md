# 0139: Stop a change that makes a contract weaker

Status: accepted

Date: 2027-01-02

PR: [#394](https://github.com/heyshadowsmith/urn-smith/pull/394)

## Context

This record amends [decision 0109](0109-give-each-command-one-job.md).
Each command compares the code with the contract as it is now.
None of them looked at the contract as it was before.
The examples have 41 rules, and `verify` still passed without 18 of them, one at a time.

## Options considered

- Only warning about a weaker contract would let an agent finish without a person seeing it.

## Decision

The new command `check changes` compares each contract and its scenarios with an older Git commit.
It stops when the contract lets through what it refused before, or when a promise or a scenario is gone.
Each problem breaks the new rule `kept-promise`.

`verify` runs this command second, after `check contract`, so it now runs ten commands.

A higher version of the contract allows all its changes.
The command then prints each change as a note, and passes, also with `--strict`.
An agent can also write a higher version, so that version is the sign that a person must look.

The base is the commit where the branch left the ref of `--base`, or `HEAD` without that option.
When the files are not in Git, the command has nothing to compare and passes.

The command compares meaning and not text.
A rule that moves to another type on the same path still counts as there.
A rule with a different pattern counts as weaker, because nothing can tell which pattern allows more.

The contract of the commands is now at version 0.2.0, because it allows one more command.

## Consequences

Each change that lets a contract allow more needs a higher version in the same change.
The check does not find a contract that was deleted or got a new name.

## Code

- [`products/urn-smith/src/scenarios/weaker.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/weaker.ts)
- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/shell/commands.ts)
- [`products/urn-smith/src/shell/git-base.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/shell/git-base.ts)
- [`products/urn-smith/src/next-command.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/next-command.ts)
