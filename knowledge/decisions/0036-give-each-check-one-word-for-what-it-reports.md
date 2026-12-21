# 0036: Give each check one word for what it reports

Status: accepted

Date: 2026-12-21

PR: [#284](https://github.com/heyshadowsmith/urn-forge-next/pull/284)

## Context

The checks of the repository used a different word for what each one reports.
`docs-check` reported gaps, and the `local/no-comments` ESLint rule reported findings.
The word drift named both a gap in the docs and a tool file that differs from what the build writes.
The word rollout named both the key in `docs-map.yml` and the stages of the risk scan.
[Decision 0017](0017-block-a-merge-on-a-doc-gap.md) sets `rollout` in `docs-map.yml` to `enforce`.
The record 0017 has the status `amended by 0036`.

## Options considered

- Keep gap, finding and drift, and explain each word on the page of its tool.
- Call each report a failure, the word the report data already uses.
- Read only mode now, and let the docs check of this change fail once.

## Decision

`docs-check` and the `local/no-comments` ESLint rule report problems.
The `docs-check` comment counts problems, and its label is `docs:problems`.
The key in `docs-map.yml` is `mode`, with the value `shadow` or `enforce`.
`docs-check` still reads a `rollout` key as `mode`, because it reads `docs-map.yml` from the merge base.

The tool build check reports build differences, so the word drift names only a doc that a change left behind.
Each README lists its dependencies under `## Dependencies`, so the word tool names only a folder in `tools/`.
The record 0017 does not change, except for its status.

## Consequences

A reader learns one word, problem, for what every check reports.
Drift means only docs drift, and rollout means only the stages of the risk scan.
docs-check reads the old rollout key until a later change drops it.

## Code

- [`docs-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/docs-map.yml)
- [`tools/docs-check/config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/config.ts)
- [`tools/docs-check/docs-check.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/docs-check/docs-check.contract.yaml)
- [`tools/eslint-plugin-no-comments/no-comments.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/no-comments.contract.yaml)
- [`tools/tool-build/tool-build.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/tool-build.contract.yaml)
