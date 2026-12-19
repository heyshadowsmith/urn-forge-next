# pr-prep

This directory contains the checks that prepare a branch before it becomes a pull request.

## Contents

- [`check-commits.ts`](check-commits.ts) runs each commit of a branch in its own worktree, with its files check, install, commitlint and the `package.json` scripts of the commit.
- [`tree-cache.ts`](tree-cache.ts) keeps the results of each tree that passed, and runs the worktrees a few at a time.
- [`commit-rules.ts`](commit-rules.ts) finds the type and the scripts of a commit with the pr-prep contract, and sorts its Markdown files unless it is `docs` or `instruction`.
- [`creates-pr.ts`](creates-pr.ts) tells if a command makes a pull request, and finds its head branch, its base branch and its repository, through the pr-prep contract.
- [`pr-prep.contract.yaml`](pr-prep.contract.yaml) is the domain contract `urn:urn-smith-tools:pr-prep`, which reads commit subjects, changed paths and the commands that can make a pull request, and picks commit scripts.
- [`pr-prep.features/`](pr-prep.features/README.md) holds the scenarios that `urn-smith test tools/pr-prep` runs against each operation of the pr-prep contract.
- [`pr-prep.gen.ts`](pr-prep.gen.ts) holds the boundary parsers and the compiled operations that URN Smith writes for the pr-prep contract.
- [`pr-prep.implementation.ts`](pr-prep.implementation.ts) holds the implementation of `commit-type`, `head-branch`, `base-branch` and `repo`, the four operations of the pr-prep contract with no body.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that the pr-prep boundary imports.
- [`core.gen.ts`](core.gen.ts) is the copy of the URN Smith core contract that the pr-prep boundary imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the core primitives of URN Smith, which the local `core.gen.ts` loads.
- [`fold.gen.ts`](fold.gen.ts) is the copy of the case folding table that the local `core.implementation.ts` loads.
- [`tz.ts`](tz.ts) is the copy of the pinned tz database version that the local `core.implementation.ts` loads.
- [`gate.ts`](gate.ts) is the Claude Code hook that blocks a pull request unless `pr-prep` prepared it with a risk report and it can join a stack.
- [`risk-scan.ts`](risk-scan.ts) runs the tests with coverage and `prisk`, and writes the risk report of the head commit to the Git directory.
- [`risk-report.ts`](risk-report.ts) finds the risk report of a commit, and tells the PR gate when a pull request has no report or an invalid one.
- [`stack.ts`](stack.ts) tells if a pull request on another branch can join the GitHub stack of that branch.
- [`instruction-files.ts`](instruction-files.ts) finds `AGENTS.md`, the Markdown files in `.agents` and `.claude`, and the files that they import.
- [`list-instructions.ts`](list-instructions.ts) prints the instruction files at a Git ref.
