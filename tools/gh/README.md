# gh

This directory contains the helper that the pull request scripts use to call the GitHub API.

## Contents

- [`gh.ts`](gh.ts) runs `gh api`, and repeats a call that fails with a server error, a network error or an empty response.
- [`gh.contract.yaml`](gh.contract.yaml) is the domain contract `urn:urn-smith-tools:gh`, which decides whether a failed call runs again and how long to wait.
- [`gh.features/`](gh.features/README.md) holds the scenarios that `urn-smith test tools/gh` checks against the compiled bodies of three operations of the gh contract.
- [`gh.generated.ts`](gh.generated.ts) holds the boundary parsers and the compiled operations that URN Smith builds from the gh contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `gh.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `gh.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the primitives of the URN Smith core.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the core uses.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the core uses.
