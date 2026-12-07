# URN Forge Self Contracts

This directory contains the contracts of URN Forge itself, which URN Forge validates like any other contract.

## Contents

- [`gh.domain-contract.yaml`](gh.domain-contract.yaml) is the contract for `urn:domain:urnforge:gh`, the logic that decides whether a failed GitHub API call runs again.
- [`linter.domain-contract.yaml`](linter.domain-contract.yaml) is the contract for `urn:domain:urnforge:linter`, the logic that finds each comment in a file that an agent writes.
- [`parser.domain-contract.yaml`](parser.domain-contract.yaml) is the contract for `urn:domain:urnforge:parser`, the logic that loads and checks a contract.
- [`ratchet.domain-contract.yaml`](ratchet.domain-contract.yaml) is the contract for `urn:domain:urnforge:ratchet`, the logic that compares the locked IR sections of a contract with its golden snapshot.
