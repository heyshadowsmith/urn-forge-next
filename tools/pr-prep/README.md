# pr-prep

This directory contains the checks that prepare a branch before it becomes a pull request.

## Contents

- [`check-commits.ts`](check-commits.ts) checks each branch commit in its own worktree with the tests it reaches, and writes the coverage of the last commit that runs tests.
- [`affected-tests.ts`](affected-tests.ts) reads the diff and the imports of the head, and picks the test files that a change reaches through the pr-prep contract.
- [`tree-cache.ts`](tree-cache.ts) keeps the results and the coverage of each tree, and runs the worktrees a few at a time.
- [`commit-rules.ts`](commit-rules.ts) finds the type and the scripts of a commit with the pr-prep contract, and sorts its Markdown files unless it is `docs` or `instruction`.
- [`creates-pr.ts`](creates-pr.ts) tells if a command makes a pull request, and finds its head branch, its base branch and its repository, through the pr-prep contract.
- [`pr-prep.contract.yaml`](pr-prep.contract.yaml) is the domain contract `urn:urn-smith-tools:pr-prep`, which reads commits and the commands that make a pull request, picks scripts and tests, and checks the standing reason.
- [`pr-prep.features/`](pr-prep.features/README.md) holds the scenarios that `urn-smith test tools/pr-prep` runs against each operation of the pr-prep contract.
- [`pr-prep.generated.ts`](pr-prep.generated.ts) holds the boundary parsers and the compiled operations that URN Smith writes for the pr-prep contract.
- [`pr-prep.implementation.ts`](pr-prep.implementation.ts) holds the implementation of `commit-type`, `head-branch`, `base-branch` and `repo`, the four operations of the pr-prep contract with no body.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that the pr-prep boundary imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that the pr-prep boundary imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the core primitives of URN Smith, which the local `core.generated.ts` loads.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the local `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the local `core.implementation.ts` loads.
- [`gate.ts`](gate.ts) is the Claude Code hook that blocks a pull request unless `pr-prep` prepared it and it can join a stack.
- [`risk-scan.ts`](risk-scan.ts) runs the risk scan with the coverage file of the head commit, or with a new coverage run, and writes the risk report.
- [`risk-report.ts`](risk-report.ts) finds the risk report and the coverage file of a commit, and tells through the pr-prep contract when a branch that follows decision 0038 does not score `auto`.
- [`standing.ts`](standing.ts) fails the `risk-scan` status of a pull request that follows decision 0038 and does not score `auto`.
- [`stack.ts`](stack.ts) tells if a pull request on another branch can join the GitHub stack of that branch.
- [`instruction-files.ts`](instruction-files.ts) finds `AGENTS.md`, the Markdown files in `.agents` and `.claude`, and the files that they import.
- [`list-instructions.ts`](list-instructions.ts) prints the instruction files at a Git ref.
