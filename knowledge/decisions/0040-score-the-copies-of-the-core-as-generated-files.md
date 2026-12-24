# 0040: Score the copies of the core as generated files

Status: accepted

Date: 2026-12-24

PR: [#329](https://github.com/heyshadowsmith/urn-forge-next/pull/329)

## Context

The build writes the same seven files, such as `core.implementation.ts` and `runtime.ts`, into the folder of each tool.
The risk scan is one of these tools, and `risk-map.yml` put its whole folder at tier 5.
So a pull request that changed the core got a high score for the copies in `tools/risk-scan/`, and the verdict `blocked` or `split`.
[`tool-build`](../tool-build.md) fails when a copy is different from what the build writes.

## Options considered

- Counting everything the build writes as generated would lower the guard on the scan's own rules.
- Leaving the copies out of the scan would hide a change by hand from its report.

## Decision

`risk-map.yml` puts the seven copies in the folder of each tool at tier 1, with the other generated files.
Each other script and contract in `tools/risk-scan/` stays at tier 5, and so does `risk-scan.generated.ts`.
A test compares the names in the map with the files of each tool, so a new copy cannot miss the rule.

## Consequences

The same rule covers the copies in every tool, so they all score as generated files.

## Code

- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
- [`tools/risk-scan/risk-map.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/risk-map.test.ts)
