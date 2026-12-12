# 0028: Score the examples as tests in the risk scan

Status: accepted

Date: 2026-12-12

PR: [#144](https://github.com/heyshadowsmith/urn-forge-next/pull/144)

## Context

Decision 0041 of the product moves the example contracts to the `examples/` folder at the root of the repository.
Only the tests of the product read these files: they build each example, run its cases and ratchet its model.
No Surface rule of `risk-map.yml` matched the folder, so the test that each tracked file has a Surface failed.

## Options considered

- Code surface: An example change would weigh like a product change, though no shipped code runs it.
- Docs surface: A broken example would score as prose, though the tests build it.

## Decision

`risk-map.yml` puts `/examples/**` on the `test` Surface, as [decision 0023](0023-score-product-fixtures-as-tests.md) does for fixtures and [decision 0024](0024-score-golden-snapshots-as-tests.md) does for snapshots.
The Markdown files in that folder stay on the `docs` Surface.

## Consequences

A pull request that adds or changes an example no longer lands elevated for it.

## Code

- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
