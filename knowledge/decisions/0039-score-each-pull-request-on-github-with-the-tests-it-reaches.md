# 0039: Score each pull request on GitHub with the tests it reaches

Status: accepted

Date: 2026-12-21

PR: [#287](https://github.com/heyshadowsmith/urn-forge-next/pull/287)

## Context

[Decision 0032](0032-run-the-slow-checks-before-the-push.md) ran the risk scan only on the machine that prepared the pull request, and no workflow reported it.
So `tools/risk-scan/github.ts` had no caller: no pull request got its `risk:` label or its `risk-scan` status, and none could turn on auto-merge, whatever `rollout` said.
`check-commits` and the local risk scan ran the whole suite, about 4 minutes, or 6.5 with coverage, on a machine with 4 cores.
Most changes reach only some of the test files.

## Options considered

- Run the tests that a change reaches, then score it on GitHub: GitHub gets the status that auto-merge needs, and small changes stay fast.
- Run the whole suite on GitHub for each pull request: The wait for each small fix grows with every test that the repository adds.
- Keep the risk scan on the machine that prepared the pull request: Auto-merge never turns on, because GitHub never gets the score.

## Decision

`tools/pr-prep/affected-tests.ts` picks the test files that a change reaches, from the diff and the files of the head alone, by these rules:

- A change to Markdown or a license file alone runs no test.
- A change to any other file that is not TypeScript runs the whole suite, because a test can read that file without an import.
- A test runs when it changed, or when it reaches a changed file.
  It reaches a file through its imports, or through a `.ts` path that it names in a string.
  For example, a test that spawns a command names the path of that command.
- A test that lists files, with `readdir`, a glob or `git ls-files`, runs for every change.
- A changed TypeScript file that no test imports or names runs the whole suite.

The [`pr-prep` contract](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/pr-prep.contract.yaml) holds these rules, and its scenarios test them.
`affected-tests.ts` reads the diff, follows the imports and finds the tests that list files, then gives these facts to the contract.

The `Risk` workflow runs on `pull_request_target`, so it uses the workflow, the scan and the risk map of the base.
A pull request cannot change them.
The workflow runs only for a pull request from a branch of this repository.

The first job gets the files of the head with no write access, and runs the picked tests with coverage.
Then it gives the coverage and the result to the second job.
The second job, `Score the risk of the pull request`, runs the scan of the base on the commits of the head with that coverage and result.
Then `tools/risk-scan/github.ts` posts the comment, the `risk:` label and the `risk-scan` status, and turns on auto-merge for `auto` when `rollout` is `auto`.
Auto-merge makes a merge commit, so each commit of the pull request stays in the history of `main`.
`tools/pr-prep/standing.ts` marks the `risk-scan` status as failed when a commit follows [decision 0038](0038-let-one-standing-reason-cover-a-fix-that-scores-auto.md) and the scan does not score the pull request `auto`.
The `can-use-standing-reason` operation of the same contract makes that decision.

Then `pr-summary` writes the description of the pull request.

A test that the rules do not pick neither imports nor names a changed file, so its own process covers none of the changed lines.
So the coverage of the changed lines from the picked tests matches the whole suite, and the scan gives the same Detection.

`check-commits` runs the tests that each commit reaches, by the same rules, in place of the whole suite.
The PR gate no longer asks for a risk report on the machine that opens the pull request.

`risk-map.yml` puts these files at tier 5 on the `config` Surface, beside the scan:

- `affected-tests.ts`, `standing.ts` and `risk-report.ts`
- the `pr-prep` contract and the file that URN Smith builds from it
- `risk.yml`

So a change to how the workflow scores a pull request never scores `auto`.

The rules read only Git objects.
The scan reads only the commits, the diff, the risk map, the coverage, the result of the tests and the body of the pull request.
So the same pull request with the same body always gets the same tests and the same score.

## Consequences

Each pull request from a branch of this repository gets its risk label and status on GitHub.
Auto-merge can turn on once the human moves the rollout to auto.
A pull request waits only for the tests that its change reaches.
A test that reads a TypeScript file without importing, listing or naming it can be skipped.
A change to Markdown alone runs no test, even when a test reads that page.
A change to a contract, a fixture or another file that is not TypeScript runs the whole suite.
Code on a branch of this repository can still write a false coverage file or test result.

## Code

- [`tools/pr-prep/pr-prep.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/pr-prep.contract.yaml)
- [`tools/pr-prep/affected-tests.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/affected-tests.ts)
- [`tools/pr-prep/standing.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/standing.ts)
- [`tools/pr-prep/check-commits.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/check-commits.ts)
- [`tools/pr-prep/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/gate.ts)
- [`.github/workflows/risk.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.github/workflows/risk.yml)
- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
