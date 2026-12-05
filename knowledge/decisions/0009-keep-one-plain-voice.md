# 0009: Keep all docs in one plain voice

Status: accepted

Date: 2026-12-04

PR: [#5](https://github.com/heyshadowsmith/urn-forge-next/pull/5)

## Context

Many people and agents write the docs.
A review line by line is slow, and it does not find each banned word.

## Options considered

- Nobody weighed another option when the repository made this rule.

## Decision

The `urn-forge` Vale style checks all Markdown for banned words, the passive voice and long sentences.

## Consequences

All docs keep one plain voice, and nobody reviews them line by line for it.
Banned words and the passive voice are caught before readers see them.

## Code

- [`.vale.ini`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.vale.ini)
- [`.vale/styles/urn-forge/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/.vale/styles/urn-forge)
