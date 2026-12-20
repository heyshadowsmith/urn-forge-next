# prisk

This directory contains the risk scan that scores each pull request, and the [risk scan page](../../knowledge/risk-scan.md) tells how it works.

## Contents

- [`cli.ts`](cli.ts) runs the scan and writes `prisk-report.json` and the pull request comment.
- [`scan.ts`](scan.ts) finds the facts of each changed file, then checks and scores the pull request and tests it for a split through the prisk contract.
- [`classify.ts`](classify.ts) gives each path its Surface and tier from `risk-map.yml`, through the operations of the prisk contract.
- [`commitlint-plugin.ts`](commitlint-plugin.ts) adds the commitlint rules for the body and the trailers of a commit message.
- [`config.ts`](config.ts) reads and validates `risk-map.yml`.
- [`coverage.ts`](coverage.ts) reads LCOV coverage and finds the coverage of the changed lines, through the operations of the prisk contract.
- [`deps.ts`](deps.ts) finds the dependency changes in a manifest through the prisk contract, asks semver which bumps are major, and scores their Occurrence.
- [`diff.ts`](diff.ts) runs git to collect the changed files and lines between two commits, and reads its output through the prisk contract.
- [`fixture.ts`](fixture.ts) makes the Git repositories and reports that the tests use.
- [`git.ts`](git.ts) runs Git commands in a folder.
- [`github.ts`](github.ts) posts the comment, the `risk:` label and the `prisk` status that the prisk contract picks for a pull request.
- [`globs.ts`](globs.ts) compares paths with patterns in the style of `.gitignore`, with picomatch and the operations of the prisk contract.
- [`instructions.ts`](instructions.ts) reads the files that steer agents, and follows their `@` imports through the prisk contract.
- [`logic-lines.ts`](logic-lines.ts) finds the code lines of a script with the TypeScript compiler, and the changed lines that hold logic through the prisk contract.
- [`message.ts`](message.ts) reads a commit message and checks its trailers through the operations of the prisk contract.
- [`prisk.contract.yaml`](prisk.contract.yaml) is the domain contract `urn:urn-smith-tools:prisk`, which checks commits and Effects, sorts paths, reads changes, scores risk, plans splits, and writes the comment and status.
- [`prisk.features/`](prisk.features/README.md) holds the scenarios of each operation of the prisk contract, which `urn-smith test tools/prisk` runs against the implementation.
- [`prisk.generated.ts`](prisk.generated.ts) holds the boundary parsers and the operations that URN Smith builds from the prisk contract.
- [`prisk.implementation.ts`](prisk.implementation.ts) holds the implementation of the operations of the prisk contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `prisk.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `prisk.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core primitives that the prisk copy of `core.generated.ts` loads.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the prisk copy of `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the prisk copy of `core.implementation.ts` loads.
- [`registry.ts`](registry.ts) reads the YAML of the feature flag registry, and finds the flags that change through the prisk contract.
- [`report.ts`](report.ts) writes the report, and writes the comment and the squash commit trailers through the prisk contract.
- [`schema.json`](schema.json) is the JSON Schema of `risk-map.yml`.
- [`split.ts`](split.ts) reads the text of each docs file, and plans a split through the `split-plan` operation of the prisk contract.
- [`ts-analysis.ts`](ts-analysis.ts) uses the TypeScript compiler to find code lines, structure, complexity and exports.
- [`types.ts`](types.ts) holds the types of the report.
