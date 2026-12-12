# 0042: Build no contract of URN Forge itself

Status: accepted

Date: 2026-12-12

PR: [#150](https://github.com/heyshadowsmith/urn-forge-next/pull/150)

## Context

[Decision 0034](0034-build-the-tools-with-the-public-command.md) tells how each tool builds its contract, and how URN Forge builds its own contracts.
[Decision 0037](0037-check-the-tool-files-from-the-repository.md) moves the check of the tool files to `tools/tool-build/`.
URN Forge builds its own contracts through `SELF_HOSTED_DOMAIN` in `src/emit/domain/hosted.ts`.
The product removed the parser and the ratchet, the last of those contracts, with the capability format.
`SELF_HOSTED_DOMAIN` is empty, so that code builds nothing.

## Options considered

- Keeping the self-hosting code for the contract-language contract would keep code that builds nothing until that contract exists.
- Dropping only the link to hosted.ts from decision 0034 would leave a record that describes code that is gone.
- Building a contract of URN Forge itself as a tool, with the public command, would put a copy of the shipped files in the source of the product.

## Decision

The product builds no contract of URN Forge itself.
The product no longer has `src/emit/domain/hosted.ts`, `hostedDriftErrors` or `SELF_HOSTED_DOMAIN`.
The file that the `emitContract` function writes always imports the runtime and each other contract from its own folder.
The model ratchet locks the core contract and the examples.
The `update-snapshots` command writes their snapshots and `core.gen.ts`.

As before, each tool keeps its domain contract in the folder of its code.
The tool builds that contract with the public command, `urn-forge build --strict --out <tool folder> <tool folder>`.
The tool folder holds what that command writes, with its own copy of the four shipped files.
[Decision 0037](0037-check-the-tool-files-from-the-repository.md) tells how the repository checks those files.

## Consequences

The build script checks only the snapshots, the core and the domain fixtures, so less code has to keep working.
A contract of URN Forge itself needs a new decision on where its code comes from before it can build.
The core stays the only contract of URN Forge itself with a snapshot in snapshots/domain/.

## Code

- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/gate.ts)
- [`src/model/snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/model/snapshots.ts)
- [`src/emit/domain/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/emit.ts)
