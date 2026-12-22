# 0033: Reuse the coverage and the tool suites that passed

Status: amended by 0038

Date: 2026-12-19

PR: [#266](https://github.com/heyshadowsmith/urn-forge-next/pull/266)

## Context

[Decision 0032](0032-run-the-slow-checks-before-the-push.md) runs `check-commits` and the risk scan before the push.
`check-commits` ran the tests of each commit, and `tools/pr-prep/risk-scan.ts` ran the tests of the head again with coverage.
On a machine with 4 cores, the tests took about 4 minutes, and about 6.5 minutes with coverage.
The test of the tools ran the scenarios and the property run of each of nine tools at each run, about 1.5 minutes, even when no tool changed.

## Options considered

- Running the tests plain in check-commits and again with coverage cost four more minutes per PR.
- Running every commit with coverage would slow each commit by half to save one run per PR.

## Decision

`check-commits` runs the tests of the last commit of its range that runs `test` with coverage.
It puts the coverage flags right after `node --test` in the `test` script of that commit, and saves the lcov file as `pr-prep-cache/<tree>.lcov.info` in the Git directory, under the tree of the head.
`tools/pr-prep/risk-scan.ts` reuses that file when it exists for the tree of the head, and runs the tests with coverage itself when it does not.

The test of the tools in `products/urn-smith/src/scenarios/run.test.ts` skips a tool suite that passed with the same inputs.
The key of a suite covers the files of the tool, the tree of the tool at the base, the source of URN Smith, `package-lock.json` and the Node.js major version.
A pass leaves a marker in `urn-smith-suites` in the Git directory, so each worktree of `check-commits` shares it.
`PR_PREP_NO_CACHE` turns off the saved coverage and the suite cache.

## Consequences

The risk scan of a pull request takes seconds when check-commits ran its head first.
A tool suite that passed with the same inputs does not run again in another commit or worktree.
A cached tool suite adds no coverage, so only the coverage of changed tools reaches the risk scan.

## Code

- [`tools/pr-prep/check-commits.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/check-commits.ts)
- [`tools/pr-prep/tree-cache.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/tree-cache.ts)
- [`tools/pr-prep/risk-scan.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/risk-scan.ts)
- [`products/urn-smith/src/scenarios/run.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.test.ts)
