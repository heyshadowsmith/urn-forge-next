# 0046: Read the address of the repository from the pull request

Status: accepted

Date: 2026-12-31

PR: [#375](https://github.com/heyshadowsmith/urn-smith/pull/375)

## Context

The repository changed its name from `urn-forge-next` to `urn-smith`.
[Decision 0017](0017-block-a-merge-on-a-doc-gap.md) says that `docs-check` reads `docs-map.yml` from the base branch.
That file holds the address of the repository, and `docs-check` compares each link of a decision record with it.
So a pull request with the new address in each link did not pass.

## Options considered

- Reading all the rules from the pull request would let it loosen the rules that check it.

## Decision

`docs-check` reads `repo_url` from the head of the pull request.
It still reads each other setting of `docs-map.yml` from the merge base.
This record changes that part of decision 0017.

## Consequences

A pull request that changes the address must also change each link to a pull request.

## Code

- [`tools/docs-check/run.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/tools/docs-check/run.ts)
- [`docs-map.yml`](https://github.com/heyshadowsmith/urn-smith/blob/main/docs-map.yml)
