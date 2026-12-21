# 0053: Keep the tool contracts in their own namespace

Status: accepted

Date: 2026-12-15

PR: [#197](https://github.com/heyshadowsmith/urn-forge-next/pull/197)

## Context

[Decision 0036](0036-move-a-tool-contract-to-a-domain-contract.md) gives each tool contract the URN `urn:urn-forge:<tool>`, like the core and the language contract.
The product takes the name URN Smith before its first release, and its URNs then freeze.
Only the product and its docs ship, and the tools of this repository stay private.
A tool URN in the namespace of the product would name a part that no user can load.

## Options considered

- Tools such as gh and doctor become urn:urn-smith-tools:gh, apart from the product's own contracts.
- Tools become urn:repo:gh, a short namespace that says they belong to this repository only.

## Decision

Each tool contract has the namespace `urn-smith-tools`, such as `urn:urn-smith-tools:gh`.
The core, the contract-checking contract and the scenario-checking contract keep the namespace of the product.
This line replaces the line of decision 0036 that names the URN of a tool contract.

## Consequences

The product namespace holds only the contracts that ship, so the tools can change without breaking it.

## Code

- [`tools/github-retry/github-retry.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/github-retry/github-retry.contract.yaml)
- [`tools/tool-build/check.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/check.test.ts)
