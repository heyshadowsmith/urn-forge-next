# 0008: Write one sentence per line

Status: accepted

Date: 2026-12-04

PR: [#4](https://github.com/heyshadowsmith/urn-forge-next/pull/4)

## Context

A Markdown diff shows each changed line.
When a line holds many sentences, the diff does not show which sentence changed.

## Options considered

- Nobody weighed another option when the repository made this rule.

## Decision

markdownlint requires one sentence on each line of Markdown.

## Consequences

A prose diff shows exactly which sentence changed.
Each Markdown file has the same structure.

## Code

- [`.markdownlint-cli2.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.markdownlint-cli2.yaml)
