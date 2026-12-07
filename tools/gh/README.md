# gh

This directory contains the helper that the pull request scripts use to call the GitHub API.

## Contents

- [`gh.ts`](gh.ts) runs `gh api`, and repeats a call that fails with a server error, a network error or an empty response.
- [`gh.gen.ts`](gh.gen.ts) is the boundary parser that URN Forge builds from [the gh contract](../../products/urn-forge/contracts/urnforge/gh.domain-contract.yaml).
- [`gh.core.gen.ts`](gh.core.gen.ts) holds the signature of each derivation of the gh contract.
- [`gh.core.ts`](gh.core.ts) decides whether an error is transient, whether a failed call runs again, and how long to wait.
