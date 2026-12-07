# 0024: Score golden snapshots as tests in the risk scan

Status: accepted

Date: 2026-12-07

PR: [#75](https://github.com/heyshadowsmith/urn-forge-next/pull/75)

## Context

Decision 0003 of the product, in [#74](https://github.com/heyshadowsmith/urn-forge-next/pull/74), stores a golden IR snapshot for each ratcheted contract in `products/urn-forge/snapshots/`.
Only the tests read these files, so no coverage report names them.
So `prisk` scored each snapshot as code with no coverage, as it scored fixtures before [decision 0023](0023-score-product-fixtures-as-tests.md).

## Options considered

- Land elevated: Every snapshot update would need a rollback plan for a file that never ships.
- Ratchet coverage: Teaching prisk which files a test reads needs changes to its code and schema.
- Snapshots under fixtures: Snapshots are the expected output of the build, not input that tests feed in.

## Decision

`risk-map.yml` puts `/products/urn-forge/snapshots/**` on the `test` Surface, and keeps it off the `code` Surface.
The Markdown files in that folder stay on the `docs` Surface.

## Consequences

A pull request that adds or updates a snapshot no longer lands elevated for it.
Updating an existing snapshot counts as editing a test, so its commit cannot prove Effect none.
A locked section still changes only in a reviewed pull request, as decision 0003 requires.

## Code

- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
