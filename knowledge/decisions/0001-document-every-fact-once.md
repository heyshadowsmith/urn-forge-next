# 0001: Document every fact once, in layers

Status: accepted

## Context

Humans and AI agents read this repository.
They want to find a fact quickly and be sure that it is correct.
Before this decision, nothing checked if a doc was available, if it continued to be correct, or if a fact was in two locations.

## Decision

Each fact has one home in five layers: `CLAUDE.md`, folder READMEs, site indexes, pages and decision records.
All other files give one line and a link.
`docs-check` checks the layers, and the `knowledge-manager` agent corrects the problems before each pull request.
When a commit changes behavior but all docs continue to be correct, the commit has a `Docs: unchanged` trailer.

## Consequences

A reader reads only the layers that are necessary to answer the question.
When a fact changes, the author edits only one file.
A pull request that changes behavior also changes the docs, or it tells why a doc change is not necessary.
The check starts in shadow mode.
This gives time to adjust its rules before the check blocks a pull request.
