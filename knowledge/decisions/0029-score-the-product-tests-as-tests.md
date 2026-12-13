# 0029: Score the tests of the product as tests in the risk scan

Status: accepted

Date: 2026-12-13

PR: [#173](https://github.com/heyshadowsmith/urn-forge-next/pull/173)

## Context

The risk scan gives each file the first Surface in `risk-map.yml` whose rules match it.
The `code` Surface comes before the `test` Surface, and its rules matched each file in `products/urn-forge/`.
So the risk scan scored the test files and the feature files of the product as code.
A pull request that added scenarios to the product had to have an `Effect` for files that never ship.

## Options considered

- Land elevated: Each new test or feature file would need a rollback plan for a file that never ships.
- Keep as code: A pull request that edits a test could never prove Effect none for a new feature file.
- Move to fixtures: The feature files of the core belong next to the core that they grade.

## Decision

The `code` Surface of `risk-map.yml` does not include the test files, the feature files and the Markdown files of the product.
The `test` Surface includes each `*.test.*` file and each `*.feature` file.
The Markdown files of the product stay on the `docs` Surface.

## Consequences

- A pull request that adds tests or scenarios to the product no longer lands invalid for them.
- Editing an existing test or feature file counts as editing a test, so its commit cannot prove Effect none.
- The code of the product stays on the code Surface, with its tests as the proof of an Effect.

## Code

- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
