# pr-prep

This directory contains the checks that prepare a branch before it becomes a pull request.

## Contents

- [`check-commits.ts`](check-commits.ts) runs each commit of a branch in its own worktree, with its files check, install, commitlint and `package.json` scripts.
- [`tree-cache.ts`](tree-cache.ts) keeps the results of each tree that passed, and runs the worktrees a few at a time.
- [`commit-rules.ts`](commit-rules.ts) finds the Markdown files in a commit that is not a `docs` or `instruction` commit.
- [`creates-pr.ts`](creates-pr.ts) tells if a command makes a pull request, and finds its head branch, its base branch and its repository.
- [`gate.ts`](gate.ts) is the Claude Code hook that blocks a pull request until the `pr-prep` skill prepares its branch, and blocks a pull request on another branch that cannot join a GitHub stack.
- [`stack.ts`](stack.ts) tells if a pull request on another branch can join the GitHub stack of that branch.
- [`instruction-files.ts`](instruction-files.ts) finds `AGENTS.md`, the Markdown files in `.agents` and `.claude`, and the files that they import.
- [`list-instructions.ts`](list-instructions.ts) prints the instruction files at a Git ref.
