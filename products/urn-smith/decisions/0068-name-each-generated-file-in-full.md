# 0068: Name each generated file in full

Status: accepted

Date: 2026-12-20

PR: [#269](https://github.com/heyshadowsmith/urn-forge-next/pull/269)

## Context

[Decision 0004](0004-limit-never-the-file-to-generated-files.md) lets the build rewrite only a file with a `gen` marker in its name, such as `invoice.gen.ts`.
[Decision 0064](0064-call-the-code-a-user-writes-the-implementation.md) named the file that a person or an agent writes `<domain>.implementation.ts`.
The short marker gen no longer matched the spelled-out names of its siblings, such as `<domain>.implementation.ts`, `<domain>.contract.yaml` and `<domain>.model.json`.
A blind read test picked the full word generated.
The record 0004 has the status `amended by 0068`.

## Options considered

- Keeping gen would leave the one short name among spelled-out siblings like implementation.
- Accepting both gen and generated would let the build overwrite a file under two names.
- Keeping _gen for Go and Rust would give one kind of file two markers across languages.

## Decision

The build writes and overwrites only a file whose name is `<name>.generated.<ext>`, such as `invoice.generated.ts`.
In Go and Rust, the name is `<name>_generated.<ext>`.
The build writes `<domain>.generated.ts` for each contract, and ships `core.generated.ts` and `case-folding.generated.ts`.

`writeGenerated` refuses each other path with `<path> is not named as a generated file, so the build may not write it`.
Thus it refuses a path with the old marker, such as `invoice.gen.ts`.
The `test` command trusts each `<name>.generated.ts` file in the folder of an implementation, in the pure subset and in the sandbox.
The record 0004 does not change, except for its status.

## Consequences

The build now refuses to write a path with the old gen name.
An out folder from an older build keeps stale gen copies that the build no longer updates.
Code that imports a gen file by name must import its generated file instead.
The test command no longer trusts an old gen file in the sandbox.

## Code

- [`products/urn-smith/src/emit/typescript/write.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/write.ts)
- [`products/urn-smith/src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
- [`products/urn-smith/src/emit/typescript/build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/build.ts)
- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/scenarios/sandbox.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/sandbox.ts)
