# 0005: Build a tool's files next to the tool

Status: superseded by 0036

Date: 2026-12-07

PR: [#88](https://github.com/heyshadowsmith/urn-forge-next/pull/88)

## Context

URN Forge now compiles the `gh` tool from its own contract, `urnforge/gh`.
The tool lives in `tools/gh/`, outside the `urn-forge` workspace.
The ratchet and the gate look for each contract of URN Forge in `contracts/urnforge/`.
The files that the build writes from the contract need a home.

## Options considered

- Files in the product: The tool would import across workspaces, so a product change could break the tool.
  Files far from the tool would hide its parser and core from a reader of tools/gh/.
  The import would tie the build of tools/gh/ to the folder layout of the product.

## Decision

The build writes the files of a tool's contract next to the tool, such as `tools/gh/gh.gen.ts`, `tools/gh/gh.core.gen.ts` and `tools/gh/gh.implementation.ts`.
The contract of the tool stays in `contracts/urnforge/`, such as `contracts/urnforge/gh.domain-contract.yaml`, so the ratchet and the gate find it.
`SELF_HOSTED` in the gate maps the name of each such contract to the folder of its tool.

## Consequences

Each new self-hosted tool needs a line in SELF_HOSTED that names the folder of the tool.
The gate checks files outside the product workspace for drift.
The root package lists Valibot, because the generated parser of gh imports it.

## Code

- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/gate.ts)
- [`contracts/urnforge/gh.domain-contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/ccdd6ce/products/urn-forge/contracts/urnforge/gh.domain-contract.yaml)
- [`tools/github-retry/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/github-retry)
