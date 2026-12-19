# 0031: Check each commit with the scripts it needs

Status: superseded by 0032

Date: 2026-12-19

PR: [#259](https://github.com/heyshadowsmith/urn-forge-next/pull/259)

## Context

[Decision 0004](0004-check-that-every-commit-stands-alone.md) ran the full test suite at each commit of a pull request.
A commit that changes only Markdown cannot change what the tests check.
But the check of that commit also ran the full suite.
The `Risk` workflow and the `PR summary` workflow each ran the tests with coverage.
The `PR summary` workflow also ran the risk scan a second time.
On a pull request with three commits, the full suite ran five times.

## Options considered

- Skipping the tests on a Markdown-only commit keeps the lint and the build, which read Markdown.
- Dropping the check of each commit would lose a safe revert and bisect at every commit.
- Testing only the head commit would let a commit in the middle break the tests.
- A cache of passed trees in CI needs a store that CI does not keep between runs.

## Decision

As before, `check-commits` checks each commit by itself, with `npm ci` and commitlint.
The `checks-of-commit` operation of the pr-prep contract picks the scripts of each commit.
When each path of a commit ends with `.md`, the commit runs `lint:markdown`, `lint:prose` and `build`.
This test of the `.md` extension ignores the letter case.
All other commits run `test`, `lint`, `lint:markdown`, `lint:prose` and `build`.

The `Risk` workflow runs the tests with coverage one time.
After the risk scan, its `summary` job reads the risk report.
Then this job writes the description and the labels of the pull request, and checks the title.
This decision removes the `PR summary` workflow.

## Consequences

A commit that changes only Markdown checks in minutes, not in twenty minutes.
Each pull request runs the full test suite once for coverage, not twice.

## Code

- [`tools/pr-prep/pr-prep.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/pr-prep.contract.yaml)
- [`tools/pr-prep/check-commits.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/check-commits.ts)
- [`.github/workflows/prisk.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.github/workflows/prisk.yml)
