# 0037: Allow one logo banner above a README title

Status: accepted

Date: 2026-12-21

PR: [#285](https://github.com/heyshadowsmith/urn-forge-next/pull/285)

## Context

The `readme-shape` rule of `docs-check` refused each README that did not start with its H1.
The root README and the product README now start with the `urn:smith` wordmark as a `<picture>` block above the H1.
The brand shows its wordmark where GitHub readers land first.

## Options considered

- Put the banner below the H1 and purpose, where readers do not see the logo first.
- Allow any HTML before the H1, which lets in text the check cannot read.
- Exempt only the two READMEs in docs-map.yml, which adds a list to keep up.
- Keep READMEs with no banner, so GitHub readers never see the brand.

## Decision

Before its H1, a README can start with one block of only `<picture>`, `<source>` and `<img>` lines.
`docs-check` skips that block and checks the other lines of the README as before.
A second such block, or other HTML before the H1, continues to break `readme-shape` with "a README starts with one H1".

## Consequences

A README can show a logo, and other HTML before the H1 still fails.
Each README holds at most one banner, so it stays one picture.
The banners use the files in products/docs/public, so a move of them breaks the banners.

## Code

- [`tools/docs-check/docs-check.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/docs-check.implementation.ts)
- [`tools/docs-check/docs-check.features/doc-shape.feature`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/docs-check.features/doc-shape.feature)
