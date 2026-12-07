# URN Forge Self Contracts

This directory contains the contracts of URN Forge itself, which URN Forge validates like any other contract.

## Contents

- [`commit-rules.domain-contract.yaml`](commit-rules.domain-contract.yaml) is the contract for `urn:domain:urnforge:commit-rules`, the logic that reads the type of a commit and finds the Markdown it may not change.
- [`doctor.domain-contract.yaml`](doctor.domain-contract.yaml) is the contract for `urn:domain:urnforge:doctor`, the logic that reads the pinned and installed versions of Node.js and Vale.
- [`gh.domain-contract.yaml`](gh.domain-contract.yaml) is the contract for `urn:domain:urnforge:gh`, the logic that decides whether a failed GitHub API call runs again.
- [`linter.domain-contract.yaml`](linter.domain-contract.yaml) is the contract for `urn:domain:urnforge:linter`, the logic that finds each comment in a file that an agent writes.
- [`parser.domain-contract.yaml`](parser.domain-contract.yaml) is the contract for `urn:domain:urnforge:parser`, the logic that loads and checks a contract.
- [`pr-request.domain-contract.yaml`](pr-request.domain-contract.yaml) is the contract for `urn:domain:urnforge:pr-request`, the logic that tells if a tool call creates a pull request and reads its branches.
- [`ratchet.domain-contract.yaml`](ratchet.domain-contract.yaml) is the contract for `urn:domain:urnforge:ratchet`, the logic that compares the locked IR sections of a contract with its golden snapshot.
- [`why-guard.domain-contract.yaml`](why-guard.domain-contract.yaml) is the contract for `urn:domain:urnforge:why-guard`, the logic that reads a command for tampering, a push and a pull request title.
