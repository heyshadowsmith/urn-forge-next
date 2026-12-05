# prisk

This directory contains the risk scan that scores each pull request, and the [risk scan page](../../knowledge/risk-scan.md) tells how it works.

## Contents

- [`cli.ts`](cli.ts) runs the scan and writes `prisk-report.json` and the pull request comment.
- [`scan.ts`](scan.ts) scores each changed file and gives the verdict of the pull request.
- [`classify.ts`](classify.ts) gives each path its Surface and tier from `risk-map.yml`.
- [`commitlint-plugin.ts`](commitlint-plugin.ts) adds the commitlint rules for the body and the trailers of a commit message.
- [`config.ts`](config.ts) reads and validates `risk-map.yml`.
- [`coverage.ts`](coverage.ts) reads LCOV coverage and finds the coverage of the changed lines.
- [`deps.ts`](deps.ts) finds the dependency changes in a manifest and scores their Occurrence.
- [`diff.ts`](diff.ts) collects the changed files and lines between two commits.
- [`fixture.ts`](fixture.ts) makes the Git repositories and reports that the tests use.
- [`git.ts`](git.ts) runs Git commands in a folder.
- [`github.ts`](github.ts) posts the comment, the `risk:` label and the `prisk` status on a pull request.
- [`globs.ts`](globs.ts) compares paths with patterns in the style of `.gitignore`.
- [`instructions.ts`](instructions.ts) follows the `@` imports from the files that steer agents.
- [`logic-lines.ts`](logic-lines.ts) finds the changed lines that hold logic, not comments or empty lines.
- [`message.ts`](message.ts) reads a commit message and checks its trailers.
- [`registry.ts`](registry.ts) reads the feature flag registry and finds the flags that change.
- [`report.ts`](report.ts) writes the report, the comment and the squash commit trailers.
- [`schema.json`](schema.json) is the JSON Schema of `risk-map.yml`.
- [`split.ts`](split.ts) plans how to split a pull request.
- [`ts-analysis.ts`](ts-analysis.ts) uses the TypeScript compiler to find code lines, structure, complexity and exports.
- [`types.ts`](types.ts) holds the types of the report.
