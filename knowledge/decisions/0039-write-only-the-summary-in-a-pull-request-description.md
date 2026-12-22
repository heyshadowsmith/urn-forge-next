# 0039: Write only the summary in a pull request description

Status: accepted

Date: 2026-12-22

PR: [#298](https://github.com/heyshadowsmith/urn-forge-next/pull/298)

## Context

[Decision 0003](0003-build-pr-descriptions-from-commits.md) builds the description of each pull request from its commits, with `pr-summary`.
[Decision 0032](0032-run-the-slow-checks-before-the-push.md) made the `pr-prep` skill write that description after it opens the pull request.
`update-pr.ts` replaced only the summary between two markers, and kept the other text of the description.
It removed only the session link and the footer that Claude Code adds.
The PR gate did not read the description of a new pull request.
The `bands` rollout of the risk scan failed an `elevated` pull request with no `## Rollback` section in its description.

## Options considered

- Keeping other text around the summary leaves text in the description that no commit holds.
- Replacing the text with no gate leaves extra text in view until update-pr.ts runs.
- Removing only known footers misses each new kind of text that a tool adds.

## Decision

The summary that `pr-summary` writes is the only text in the description of a pull request.
`update-pr.ts` replaces the whole description with the summary, and the summary has no markers.
The `pr-prep` skill runs it after it opens the pull request and after each push.

The PR gate refuses a tool call that creates a pull request with a description.
It does not check a call that edits a pull request, so the next run of `update-pr.ts` removes text that an edit adds.

The risk scan and the summary no longer ask for a `## Rollback` section or check for one.
An `elevated` pull request does not fail under the `bands` rollout.

The rest of decision 0003 stays.

## Consequences

Each pull request description has the same shape, with nothing around the summary.
An agent cannot create a pull request with its own text, because the gate refuses it.
Text that someone adds to a description by hand is lost when update-pr.ts runs again.
An elevated pull request no longer has to say how to undo it.

## Code

- [`tools/pr-summary/update-pr.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-summary/update-pr.ts)
- [`tools/pr-prep/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/gate.ts)
- [`tools/pr-prep/pr-prep.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/pr-prep.contract.yaml)
- [`tools/risk-scan/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/risk-scan)
- [`.agents/skills/pr-prep/SKILL.md`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.agents/skills/pr-prep/SKILL.md)
