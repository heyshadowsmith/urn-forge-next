# 0038: Check a pull request once and squash it

Status: accepted

Date: 2026-12-22

PR: [#297](https://github.com/heyshadowsmith/urn-forge-next/pull/297)

## Context

[Decision 0004](0004-check-that-every-commit-stands-alone.md) checked each commit of a branch by itself, so that anyone could revert a commit or bisect the history.
[Decision 0032](0032-run-the-slow-checks-before-the-push.md) kept that check, and moved it before the push.
A pull request with two commits of code ran the full test suite two times, and a commit that only linked a decision record could run it again.
[Decision 0005](0005-keep-markdown-in-docs-and-instruction-commits.md) kept Markdown out of code commits, so most pull requests had two or more commits.
The human gave a reason for each commit, and a title for each pull request.
URN Smith will be an npm package, and a new version corrects a published version.

## Options considered

- One full check and one squashed commit, so the wait does not grow with the number of commits.
- Keep the check of each commit, so that anyone can revert one commit, but each change waits longer.
- Check only the finished code but keep each commit on main, where some commits could be broken.

## Decision

GitHub squash-merges each pull request, so it becomes one commit on `main`.
A branch holds one commit, with its code, its tests and its Markdown.
A later commit on the branch only fixes the pull request or links its decision record.

`check-commits` runs the scripts one time, on the head of the branch, and commitlint on each message.
When an earlier commit of the branch passed every script, the head runs only the scripts for the files that changed after it.

The human picks the reasons and the title once for each pull request.
They are the message of its commit, and GitHub puts the messages of the commits into the squash commit.
The commit states one Effect, the strongest of its changes.

The `instruction` type of decision 0005 stays, for a pull request that changes only Markdown that steers agents.
The commits that are on `main` already do not change.

## Consequences

A revert undoes a whole pull request, so one fix that shares it cannot be undone alone.
Each pull request runs the full checks once, however many commits its branch has.
Each commit on main holds the title and the reasons that the human picked for its pull request.
Docs and code share one commit, so a reviewer finds the docs in the same diff as the code.

## Code

- [`tools/pr-prep/check-commits.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/check-commits.ts)
- [`tools/pr-prep/pr-prep.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/pr-prep.contract.yaml)
- [`.agents/skills/pr-prep/SKILL.md`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.agents/skills/pr-prep/SKILL.md)
