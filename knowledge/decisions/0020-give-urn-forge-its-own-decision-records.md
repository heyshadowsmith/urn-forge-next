# 0020: Give the URN Forge product its own decision records

Status: accepted

Date: 2026-12-06

PR: [#46](https://github.com/heyshadowsmith/urn-forge-next/pull/46)

## Context

This repository builds URN Forge one decision at a time.
Until now, the only decision records were the records of the repository, in `knowledge/decisions/`.
`docs-check` and the why check knew only that folder.

## Options considered

- One shared list of records for the repository and the product: One shared list would mix rules about the repository with decisions about the product.
- Records in the product docs site: The product docs site is for users of the product, and records are for the people who build it.

## Decision

The decisions about URN Forge go in `products/urn-forge/decisions/`, numbered from `0001`.
`decisions.dirs` in `docs-map.yml` lists that folder.
`docs-check` checks the shape and the numbers of its records, the same way as the records of the repository.
The why check checks their reasons the same way.
The rule that a change to the rules of the repository needs a record still counts only the records in `knowledge/decisions/`.

## Consequences

Each decision about the product is in one place, next to the code that carries it out.
The product numbers its decisions from 0001, apart from the rules of the repository.

## Code

- [`docs-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/docs-map.yml)
- [`tools/docs-check/tree.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/tree.ts)
- [`tools/docs-check/pr.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/pr.ts)
- [`tools/docs-check/config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/config.ts)
- [`tools/docs-check/docs-check.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/docs-check.contract.yaml)
- [`tools/why-ledger/branch.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/why-ledger/branch.ts)
