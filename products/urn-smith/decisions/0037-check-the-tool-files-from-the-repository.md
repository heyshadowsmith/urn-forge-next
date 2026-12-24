# 0037: Check the tool files from the repository

Status: amended by 0075

Date: 2026-12-11

PR: [#133](https://github.com/heyshadowsmith/urn-forge-next/pull/133)

## Context

Each tool builds its domain contract with the public command, `urn-forge build --strict --out <tool folder> <tool folder>` ([decision 0034](0034-build-the-tools-with-the-public-command.md)).
The goal is that the output of a packaged URN Forge can replace the files of each tool.
`TOOLS` in `src/gate.ts` listed the tool folders, and the `build` script of the product ran `toolDriftErrors` on each one.
`toolDriftErrors` read `SHIPPED` from the domain build to identify the hand files and the shipped files.
[Decision 0035](0035-emit-the-type-arguments-that-the-check-inferred.md) added the strict TypeScript check to that tool check.
In a review, the reviewer wanted to know why the tool check was in the source of URN Forge.

## Options considered

- A `--check` flag on the public command would add a mode to the product that only the tools of this repository use.
- Each tool's own test repeating the check would put a copy of the same check in each tool.
- Importing the product's list of shipped files would tie the check to the source of the product, not to its command.
- A list of tool folders would need an edit for each new tool, and could miss a tool with a contract.
- A separate pull request under or after the gh move would keep the tool list in the product for one more review.

## Decision

The product does not know about the tools of this repository.
The repository runs URN Forge only through its public command, and does not use the source of the product.
Thus the output of a packaged URN Forge can replace the files of each tool.

The `tools/tool-build/` tool checks the files of each tool.
Each folder directly in `tools/` that holds a `<domain>.contract.yaml` file is a tool, and no list names the tools.
For each tool, the check runs the public command into an empty scratch folder, and into a copy of the tool folder.
It compares the tool folder with the copy, so it does not use a list of the hand files.
It runs the strict TypeScript check on the copy, which holds the hand file from the tool folder.
[The tool build page](https://github.com/heyshadowsmith/urn-forge-next/blob/main/knowledge/tool-build.md) tells how the check works.

The root `build` script runs the check after the `build` script of each workspace.
The test of the check runs it on the tools in `tools/`.
`TOOLS` in `src/gate.ts` is empty, and the `build` script of the product no longer checks the tools.
The pull request after this one removes `TOOLS` and `toolDriftErrors`.

## Consequences

The source of the product reads no list of tool folders and no list of shipped files for the tools.
A new tool needs no edit to a list, because a contract in its folder makes it a tool.
A folder in `tools/` whose contract fails the public command fails the root `build` script.

The check runs the public command two times for each tool.
Only the path of the command, `products/urn-forge/src/cli.ts`, ties the check to the product.
The `build` script of the `urn-forge` workspace alone no longer checks the tool files.
`SELF_HOSTED` in `src/gate.ts` still names the folders of the tools whose contracts have not moved to their folders.

## Code

- [`tools/tool-build/check.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/check.ts)
- [`tools/tool-build/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/cli.ts)
- [`package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/package.json)
- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/gate.ts)
- [`src/check-build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/check-build.ts)
