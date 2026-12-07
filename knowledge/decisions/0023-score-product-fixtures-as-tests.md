# 0023: Score product fixtures as tests in the risk scan

Status: accepted

Date: 2026-12-07

PR: [#66](https://github.com/heyshadowsmith/urn-forge-next/pull/66)

## Context

The risk map put every file in `products/urn-forge/` on the `code` Surface.
The fixtures in `products/urn-forge/fixtures/` are contracts that only the tests read, so no coverage report names them.
So `prisk` scored each fixture as code with no coverage, and most steps that added or changed a fixture landed `elevated`.

## Options considered

- Land elevated: Every step that adds a fixture would need a rollback plan for a file that never ships.
- Test data list: A new list of files the suite reads needs changes to the code, schema and tests of prisk.
- Lower product tier: A lower tier for the whole product would hide real risk in its code.

## Decision

`risk-map.yml` puts `/products/urn-forge/fixtures/**` on the `test` Surface, and keeps it off the `code` Surface.
The Markdown files in that folder stay on the `docs` Surface.

## Consequences

A pull request that adds or changes fixtures no longer lands elevated for them.
Changing an existing fixture counts as editing a test, so its commit cannot prove Effect none.

## Code

- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
