# pr-prep

This directory contains the checks that prepare a branch before it becomes a pull request.

## Contents

- [`check-commits.ts`](check-commits.ts) runs each commit of a branch in its own worktree, with its files check, install, commitlint and `package.json` scripts.
- [`tree-cache.ts`](tree-cache.ts) keeps the results of each tree that passed, and runs the worktrees a few at a time.
- [`commit-rules.ts`](commit-rules.ts) reads the type of a commit, and finds the Markdown files in a commit that is not a `docs` or `instruction` commit, through [the commit-rules contract](../../products/urn-forge/contracts/urnforge/commit-rules.domain-contract.yaml).
- [`commit-rules.gen.ts`](commit-rules.gen.ts) and [`commit-rules.core.gen.ts`](commit-rules.core.gen.ts) hold the boundary and the signatures that URN Forge builds from that contract.
- [`commit-rules.core.ts`](commit-rules.core.ts) holds the logic of each derivation of that contract.
- [`creates-pr.ts`](creates-pr.ts) tells if a command makes a pull request, and finds its head branch, its base branch and its repository, through [the pr-request contract](../../products/urn-forge/contracts/urnforge/pr-request.domain-contract.yaml).
- [`pr-request.gen.ts`](pr-request.gen.ts) and [`pr-request.core.gen.ts`](pr-request.core.gen.ts) hold the boundary and the signatures that URN Forge builds from that contract.
- [`pr-request.core.ts`](pr-request.core.ts) holds the logic of each derivation of that contract.
- [`gate.ts`](gate.ts) is the Claude Code hook that blocks a pull request until the `pr-prep` skill prepares its branch, and blocks a pull request on another branch that cannot join a GitHub stack.
- [`stack.ts`](stack.ts) tells if a pull request on another branch can join the GitHub stack of that branch.
- [`instruction-files.ts`](instruction-files.ts) finds `AGENTS.md`, the Markdown files in `.agents` and `.claude`, and the files that they import.
- [`list-instructions.ts`](list-instructions.ts) prints the instruction files at a Git ref.
