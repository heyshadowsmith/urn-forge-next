# GitHub Retry

This directory contains the helper that the pull request scripts use to call the GitHub API.

## Contents

- [`gh.ts`](gh.ts) runs `gh api`, and repeats a call that fails with a server error, a network error or an empty response.
- [`github-retry.contract.yaml`](github-retry.contract.yaml) is the domain contract `urn:urn-smith-tools:github-retry`, which decides if a failed call runs again, and how long to wait.
- [`github-retry.features/`](github-retry.features/README.md) holds the scenarios that `urn-smith verify tools/github-retry` runs on each operation of the github-retry contract.
- [`github-retry.generated.ts`](github-retry.generated.ts) holds the boundary parsers and the functions of the operations that URN Smith builds from the github-retry contract.
- [`github-retry.implementation.ts`](github-retry.implementation.ts) holds the implementation of the operations of the github-retry contract that give an answer.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `github-retry.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `github-retry.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the core uses.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the core uses.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the core uses.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the core uses.
