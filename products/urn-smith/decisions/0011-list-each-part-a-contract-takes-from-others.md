# 0011: List each part a contract takes from others

Status: superseded by 0015

Date: 2026-12-08

PR: [#100](https://github.com/heyshadowsmith/urn-forge-next/pull/100)

## Context

A domain contract names definitions, rules and operations of other contracts, such as the core operations and the standard rules.
A reviewer must see every such dependency in one place, and each one must name exactly one part.

## Options considered

- Naming parts of other contracts with no list would hide what a contract depends on.
- Listing whole contracts instead of parts would let a contract depend on every part of another.
- An alias for each contract, such as core.size, would give each part two names to read.

## Decision

The `uses` section lists the URN of each part of another contract that this contract names, each once.
A URN has the form `urn:<namespace>:<domain>:<definition|rule|operation>:<name>`.
A contract that names no other part writes `uses: []`.

## Consequences

Every contract lists each core operation and standard rule that it names.
A URN may name a part that does not exist until the URNs are resolved.
A contract names each listed part by its bare name, so a local part may not take that name.

## Code

- [`src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
