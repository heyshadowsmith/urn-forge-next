# 0038: Let one standing reason cover a fix that scores auto

Status: proposed

Date: 2026-12-21

PR: [#286](https://github.com/heyshadowsmith/urn-forge-next/pull/286)

## Context

[Decision 0019](0019-every-why-is-an-answer-the-human-picked.md) makes each why in a commit body, a pull request title and a decision record an option that the human picked in `AskUserQuestion`.
Plan 11 of URN Smith lists 74 fixes that make URN Smith do what its docs and decisions already say, and change no promise.
Under decision 0019, each of those fixes asks the human the same question, and the human gives the same answer each time.
The risk scan also scored each such fix `review`, because a small change to product code scored 27, and `auto` ends at 12.
So no fix could merge on its own, even with `rollout: auto`.

## Options considered

- Let the standing reason cover a fix that scores auto: The human picks the reason once, and each fix still names it.
- Ask the human for the why of each fix: The human answers the same question for every fix.
- Lower the tier of the product code in the risk map: Any small change to the product could merge on its own.

## Decision

The standing reason is this sentence, which the human picked for plan 11:

> Close the gap between what URN Smith promises and what it does, without changing the promise.

A commit can give the standing reason with the line `Follows decision 0038.` and the trailer `Decision: 0038`, as for any decision record.
A pull request whose commits all carry `Decision: 0038` can take the header of one of its commits as its title, with no answer in the why ledger.
The PR gate refuses such a pull request unless the risk scan scores it `auto`.
Any other commit, title or decision record still needs an answer that the human picked.

The risk scan gives a fix full Detection credit when it adds a test file, edits no existing test, passes the suite and covers at least `d2_min_coverage` of its changed lines.
So a small fix that brings its own test scores 9, which is `auto`.
A docs or test file on a path of tier 4 or 5 takes a Severity of 4, so it scores at least `review`.
The risk map puts the three contracts of the language, their scenarios, the docs and the decision records at tier 4, so a change to a promise always goes to the human.

Each of these rules reads only the commits, the diff, the coverage report and the result of the suite.
The scan and the why checks use no clock, no network and no random numbers, so the same branch always gives the same score and the same answer.

The `rollout` of the risk map stays `shadow` until the human moves it to `auto`, after the branch rulesets that `bands` needs are set.

## Consequences

A fix that keeps a promise merges without a question to the human.
The human sees each such fix after it merges, with its risk scan comment.
A change to a contract, a doc or a decision record always waits for the human.
A fix in a hotspot file still scores `review`, because its Occurrence is 5.

## Code

- [`tools/why-ledger/check.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/why-ledger/check.ts)
- [`tools/why-ledger/guard.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/why-ledger/guard.ts)
- [`tools/pr-prep/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/gate.ts)
- [`tools/pr-prep/risk-report.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/risk-report.ts)
- [`tools/risk-scan/risk-scan.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/risk-scan.implementation.ts)
- [`tools/risk-scan/scan.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/scan.ts)
- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
