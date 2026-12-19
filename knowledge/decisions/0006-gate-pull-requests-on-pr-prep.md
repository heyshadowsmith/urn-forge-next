# 0006: Open a pull request only after PR Prep

Status: amended by 0032

Date: 2026-12-04

PR: [#2](https://github.com/heyshadowsmith/urn-forge-next/pull/2)

## Context

Claude Code can open a pull request at any time.
A pull request opened before PR Prep can hold commits that are not atomic or that do not say why.
Claude Code also adds its own attribution to commits and pull requests.

## Options considered

- Nobody weighed another option when the repository made this rule.

## Decision

A hook in `.claude/settings.json` blocks pull request creation until PR Prep marks the branch as prepared.
The commit and pull request attribution of Claude Code is empty.
The `pr-prep` skill writes each description from the commit messages, so nothing else adds to a commit message or a description.

## Consequences

No pull request opens until its commits are atomic and say why.
Commit messages and descriptions hold only what PR Prep and the workflow write.

## Code

- [`.claude/settings.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.claude/settings.json)
- [`tools/pr-prep/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/gate.ts)
- [`tools/pr-summary/update-pr.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-summary/update-pr.ts)
