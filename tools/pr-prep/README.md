# pr-prep

This directory contains the checks that prepare a branch before it becomes a pull request.

## Contents

- [`check-commits.ts`](check-commits.ts) checks the finished code of a branch in its own worktree and the message of each commit, and writes the coverage of the tests.
- [`tree-cache.ts`](tree-cache.ts) keeps the results and the coverage of each tree that passed.
- [`commit-rules.ts`](commit-rules.ts) finds the type of a commit and the scripts of a change with the pr-prep contract.
- [`creates-pr.ts`](creates-pr.ts) tells if a command makes a pull request and gives it a description, and finds its head branch, its base branch and its repository, through the pr-prep contract.
- [`pr-prep.contract.yaml`](pr-prep.contract.yaml) is the domain contract `urn:urn-smith-tools:pr-prep`, which reads commit subjects, changed paths and the commands that can make a pull request, picks the scripts of a change, and decides if a pull request can open.
- [`pr-prep.features/`](pr-prep.features/README.md) holds the scenarios that `urn-smith verify tools/pr-prep` runs against each operation of the pr-prep contract.
- [`pr-prep.generated.ts`](pr-prep.generated.ts) holds the boundary parsers and the functions of the operations that URN Smith writes for the pr-prep contract.
- [`pr-prep.implementation.ts`](pr-prep.implementation.ts) holds the implementation of each operation of the pr-prep contract, and the patterns that read a command.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that the pr-prep boundary imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that the pr-prep boundary imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the core of URN Smith, which the local `core.generated.ts` loads.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the local `core.implementation.ts` loads.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the local `core.implementation.ts` loads.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the local `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the local `core.implementation.ts` loads.
- [`gate.ts`](gate.ts) is the Claude Code hook that collects the facts of a new pull request, and blocks it when it has a description, when a shell variable holds its head branch or when the pr-prep contract refuses it, with the clause that refuses it.
- [`risk-scan.ts`](risk-scan.ts) runs the risk scan with the coverage file of the head commit, or with a new coverage run, and writes the risk report.
- [`risk-report.ts`](risk-report.ts) finds the risk report and the coverage file of a commit, and reads the verdict of a report that the risk scan wrote.
- [`stack.ts`](stack.ts) turns the stacks that GitHub gives into the facts of the pr-prep contract.
- [`instruction-files.ts`](instruction-files.ts) finds `AGENTS.md`, the Markdown files in `.agents` and `.claude`, and the files that they import.
- [`list-instructions.ts`](list-instructions.ts) prints the instruction files at a Git ref.
