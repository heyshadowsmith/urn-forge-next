# 0032: Run the slow checks before the push

Status: amended by 0039

Date: 2026-12-19

PR: [#263](https://github.com/heyshadowsmith/urn-forge-next/pull/263)

## Context

[Decision 0031](0031-check-each-commit-with-the-scripts-it-needs.md) ran `check-commits` in the `Commits` workflow, and the tests with coverage and `prisk` in the `Risk` workflow.
The `pr-prep` skill ran the same checks before each push, so each check ran two times.
A branch is never rewritten after its push, so a failure in CI cost a fix commit.

## Options considered

- Running the slow checks before the push lets a failure be fixed by rebuilding the commits.
- Running each check both locally and in CI spent the same half hour twice.
- Keeping the slow checks in CI turns each failure into a fix commit on a pushed branch.
- Every change goes through an agent with the PR gate, so CI need not guard other paths.

## Decision

`check-commits` and the risk scan run on the machine that prepares the pull request, and no CI workflow runs them.
`tools/pr-prep/risk-scan.ts` runs the tests with coverage and `prisk`, and writes the report to `pr-prep-risk/<commit>.json` in the Git directory.
The PR gate refuses a pull request whose head has no report, or whose report is `invalid`.
After it opens the pull request, the `pr-prep` skill writes the description and the labels of the pull request with `pr-summary` and that report.

CI keeps three checks, and each one runs in seconds.
The `Title` workflow checks the title, the `Docs` workflow runs `docs-check`, and the `Base` workflow checks the base branch.
The `Commits` and `Risk` workflows are gone.
`risk-map.yml` puts `tools/pr-prep/risk-scan.ts` at tier 5, where it replaces the `Risk` workflow.

## Consequences

A failure of a slow check is fixed before the push, with no fix commit.
A push that skips the PR gate gets no test run, no commit check and no risk scan.
The risk report lives on the machine that opened the pull request, not in CI.
CI checks only the title, the docs and the base branch, each in seconds.

## Code

- [`tools/pr-prep/risk-scan.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/risk-scan.ts)
- [`tools/pr-prep/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/gate.ts)
- [`.github/workflows/title.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.github/workflows/title.yml)
- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
