# 0026: Score generated files at tier 1 in the risk scan

Status: amended by 0034

Date: 2026-12-07

PR: [#83](https://github.com/heyshadowsmith/urn-forge-next/pull/83)

## Context

URN Forge now commits files that its own build generates, such as the boundary of its parser.
A generated file has a `gen` marker in its name, and no person or agent edits it.
`prisk` scored each one as hand-written code, so the branches of a generated parser raised a pull request to elevated.

## Options considered

- Tier 1: Their risk lives in the compiler, which its tests cover, so a generated file needs no score of its own.
- The build surface: The build surface is for the tools that build the repository, not for code that ships.
- The test surface: A generated file ships at runtime, so it is not a test.

## Decision

`risk-map.yml` puts `*.gen.*` and `*_gen.*` at tier 1.
Generated files stay on the `code` surface.
A higher tier still wins, so a generated file under `/tools/` keeps tier 2.

## Consequences

A generated file no longer lands a pull request elevated.
A change to the compiler still scores in full, as code.
Generated files stay code, so the Effect checks still apply to them.

## Code

- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
- [`tools/risk-scan/risk-map.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/risk-map.test.ts)
