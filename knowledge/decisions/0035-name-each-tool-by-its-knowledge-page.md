# 0035: Name each tool by its knowledge page

Status: accepted

Date: 2026-12-21

PR: [#282](https://github.com/heyshadowsmith/urn-forge-next/pull/282)

## Context

Three tool folders had short names that their knowledge pages did not use.
The folder `tools/prisk` held the tool of the page [Risk scan](../risk-scan.md).
The folder `tools/why` held the tool of the page [Why ledger](../why-ledger.md).
The folder `tools/gh` held the retry helper of the requests to the GitHub API, and its contract used the domain `gh`.
A reader had to learn each short name before they could find the tool.

## Options considered

- Keep prisk, gh and why, and explain each short name on its knowledge page.
- Rename the knowledge pages to match the folders, and keep the short folder names.
- Rename only prisk, the one name that a new reader cannot guess.

## Decision

The folder `tools/prisk` is now `tools/risk-scan`, and its contract uses the domain `risk-scan`.
The folder `tools/gh` is now `tools/github-retry`, and its contract uses the domain `github-retry`.
The folder `tools/why` is now `tools/why-ledger`, and its contract uses the domain `why-ledger`.
The risk scan writes `risk-scan-report.json`, and posts its comment and its status as `risk-scan`.
The files `gh.ts` and `gh.test.ts` keep their names, because in these files, gh is the name of the GitHub CLI.
In the decision records from before this change, only the links in the `## Code` section change.

## Consequences

A reader finds a tool by the same name in its folder, its page and its URN.
A new tool takes the name of its knowledge page from the start.
Old decision records keep the old names in their text, and only their code links move.

## Code

- [`tools/risk-scan/risk-scan.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/risk-scan.contract.yaml)
- [`tools/github-retry/github-retry.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/github-retry/github-retry.contract.yaml)
- [`tools/why-ledger/guard.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/why-ledger/guard.ts)
- [`.claude/settings.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.claude/settings.json)
- [`commitlint.config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/commitlint.config.ts)
- [`tools/tool-build/check.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/check.test.ts)
