# 0034: Build the tools with the public command

Status: accepted

Date: 2026-12-10

PR: [#131](https://github.com/heyshadowsmith/urn-forge-next/pull/131)

## Context

URN Forge builds some contracts into code that its own tools and its own source use ([decision 0005](0005-build-a-tools-files-next-to-the-tool.md)).
Those contracts use the capability format, and sit in `contracts/urnforge/`.
The domain build of [decision 0033](0033-build-a-set-of-domain-contracts-from-the-command-line.md) writes a `<domain>.gen.ts` file that imports the runtime and the core.
It copies the four shipped files, `runtime.ts`, `core.gen.ts`, `core.core.ts` and `fold.gen.ts`, into each out folder.
The four files hold about 150 KB.

The tools in `tools/` are not part of URN Forge.
The linter, the parser and the ratchet in `src/lint`, `src/load` and `src/ir` are part of URN Forge.
The goal is that the output of a packaged version of URN Forge can easily replace the files of each tool.

## Options considered

- A shared tools/runtime/ folder from update-snapshots would tie the tools to a writer that a packaged URN Forge lacks.
- A public --runtime <dir> build flag would make the tools depend on a flag that a packaged URN Forge might not ship.
- Keeping the tool contracts in products/urn-forge/contracts/urnforge/ would tie each tool to a path inside the product.
- Building the contracts of URN Forge itself with the public command would put a copy of the shipped files in src/lint, src/load and src/ir.
- Locking a snapshot of each tool contract in the product would tie each change to a tool contract to the ratchet of the product.
- Naming each snapshot by the domain of its contract would let a contract whose domain is core overwrite the snapshot of the core.

## Decision

Each tool keeps its domain contract in the folder of its code, as `<tool folder>/<domain>.contract.yaml`.
Each tool builds its contract with the public command, `urn-forge build --strict --out <tool folder> <tool folder>`.
The tool folder holds what that command writes, with its own copy of the four shipped files.
`TOOLS` in `src/gate.ts` lists the tool folders, and is empty for now.

The `build` script runs `toolDriftErrors`, which runs the public command for each tool into a scratch folder.
It names each built file that is different from the file in the tool folder, but never the `<domain>.core.ts` hand file.
It names a hand file that the tool folder lacks, and each `*.gen.ts` file in the tool folder that the command no longer writes.
When the command fails, `toolDriftErrors` gives the problem lines of the command.
When the command fails and prints no problem, `toolDriftErrors` gives what the command wrote to stderr.
A tool contract has no snapshot in the product.

The contracts of URN Forge itself stay in the product.
`SELF_HOSTED_DOMAIN` in `src/emit/domain/hosted.ts` maps the name of each one to the folder of its code, and is empty for now.
The check refuses the name `core`, because it names the snapshot of the core contract.
The name of a contract gives its file, `contracts/<name>.contract.yaml`.
These contracts build as one set.
When the set has a problem, URN Forge writes none of their files, and a warning counts as a problem.
Each generated file imports the runtime and the core from `src/emit/domain/`, and each other contract of the set by its relative path.
The `update-snapshots` command writes the files, and writes a stub hand file only when the folder has none.
It exits with 1 when the set has a problem.
The `build` script runs `hostedDriftErrors`, which prints each problem of the set, and each file that is different from what the command writes.
The model of each of these contracts has a golden snapshot, `snapshots/domain/<name>.ir.json`, named by its key in `SELF_HOSTED_DOMAIN`.

## Consequences

A packaged URN Forge could replace the files of each tool, because the tool uses only the public command.
Each tool folder holds about 150 KB of shipped files that it does not change.
A change to the shipped files fails the build script until each tool builds again.
A change to the contract of a tool needs no snapshot update in the product.
The linter, the parser and the ratchet share the runtime and the core of the product, with no copy.

No contract of URN Forge can overwrite the snapshot of the core, because its key names its snapshot and the check refuses the key core.
A warning in a contract of URN Forge or of a tool fails the build script.

## Code

- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/gate.ts)
- [`src/check-build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/check-build.ts)
- [`src/emit/domain/hosted.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/hosted.ts)
- [`src/model/snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/model/snapshots.ts)
- [`src/model/update-snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/model/update-snapshots.ts)
