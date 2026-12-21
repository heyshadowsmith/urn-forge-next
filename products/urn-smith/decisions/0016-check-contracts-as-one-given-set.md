# 0016: Check contracts as one given set

Status: amended by 0070

Date: 2026-12-08

PR: [#105](https://github.com/heyshadowsmith/urn-forge-next/pull/105)

## Context

The result then depends only on the files given.
It keeps file system access out of the checker.
The tests can build sets in memory.
This settles the open consequence of [0014](0014-resolve-each-name-in-a-type.md): a wrong argument to a used definition now fails the check.

## Options considered

- A search path or a folder convention would make the result depend on where the files are.
- Finding a contract by its file name would drop its namespace, so two namespaces could clash.
- Cycles in uses would make the meaning of each contract on the cycle depend on itself.
- Resolving parts in a used contract of the wrong shape would report problems from a guess.
- One list of problems for the set would hide the file that each problem belongs to.
- A version range in uses would let the set pick a version that the author never checked.

## Decision

The input of the check is a set of contract files.
The check finds each contract by the URN of its header, `urn:<namespace>:<domain>`.
It gives one list of problems for each file.

Each contract in `uses` must be in the set, at the version that `uses` pins.
Each contract must be in only one file of the set.
A chain of `uses` must not end at the contract that starts it.

When a used contract has the pinned version and the right shape, the check resolves each URN of its parts in that contract.
It applies `known-part`, `right-sort` and `type-arguments-match` to those URNs.
The check of one file is the check of a set of one file.

The check reports these problems under `loaded-contract`, `pinned-version`, `one-file-per-contract` and `acyclic-uses`.
The full URN of each of these rules starts with `urn:urn-forge:contract-language:rule:`.

## Consequences

A check of one file that uses another contract fails until the caller gives that contract's file.
A set that uses the core and standard contracts must hold their files until URN Forge ships them.
A used contract with a wrong shape hides the reference problems of each contract that uses it.
A new version of a used contract means an edit to uses in each contract that pins it.
Two contracts cannot use each other, so the parts they share must move to a third contract.
A cycle shows in each contract on it, so one fix can clear several problems.

## Code

- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
