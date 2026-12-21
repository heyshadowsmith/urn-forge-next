# 0058: Give each generated file its own name

Status: amended by 0067

Date: 2026-12-16

PR: [#209](https://github.com/heyshadowsmith/urn-forge-next/pull/209)

## Context

The `build` command names the files of each contract by its domain, such as `ledger.gen.ts`.
It also ships `core.gen.ts`, `core.implementation.ts` and `fold.gen.ts` into the out folder.
Two contracts of a set with the same domain, in two namespaces, wrote their files to the same names.
A contract with the domain `fold` replaced the shipped fold table with its own file.
The check accepted such a set.
Then the build overwrote the files and reported no problem.

## Options considered

- check refuses a set whose files would share a name, so build never overwrites a file.
- Generated files take the namespace in their names, such as acme-ledger.gen.ts, so no names clash.

## Decision

The contract-checking contract has two more set rules.
`unique-domain` refuses a contract when a different contract of the set has the same domain.
The core contract is in each set, so a contract with the domain `core` breaks this rule.
`free-domain-name` refuses a domain that has the name of a generated or implementation file that `build` ships, `core` or `fold`.
The check reports each of them at `/contract/domain`.
Each generated file keeps the name of its domain.

## Consequences

build never writes the file of one contract over another, or over a file it ships.

## Code

- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/cli-check.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/cli-check.test.ts)
