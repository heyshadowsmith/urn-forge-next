# 0024: Check a set of domain contracts from the command line

Status: amended by 0071

Date: 2026-12-08

PR: [#116](https://github.com/heyshadowsmith/urn-forge-next/pull/116)

## Context

Authors need to run the check without writing code.
CI needs one command that fails on a broken set of contracts.

## Options considered

- Replacing validate would break the commands that check the capability contracts.
- A JSON output would add a format before any tool needs it.
- Checking each file alone would miss the references between contracts.

## Decision

The new `check` command accepts files and folders.
It checks all `<domain>.contract.yaml` files in each folder and its subfolders as one set.
It prints one line for each problem, with the file, the path, the severity, the URN of the rule and the message.

It exits with 1 when a problem is an error.
It also exits with 1 when a problem is a warning and the command line includes `--strict`.
Otherwise, it exits with 0.
A path that it cannot read is an error.
The `validate` and `build` commands stay as they are.

## Consequences

A folder is one set, so a stray copy of a contract fails one-file-per-contract.
Two commands check two kinds of contracts until the capability contracts go away.
A script reads the problems from text lines, not JSON.

## Code

- [`src/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
