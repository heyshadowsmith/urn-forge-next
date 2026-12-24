# 0031: Build the core through the emitter

Status: amended by 0064

Date: 2026-12-10

PR: [#126](https://github.com/heyshadowsmith/urn-forge-next/pull/126)

## Context

Each set of domain contracts holds the core contract ([decision 0017](0017-ship-one-core-contract-in-each-set.md)).
Each generated file imports the TypeScript of the core contract.
Some core operations have the body `none`, so the implementation of the core writes them.
The `sha256` operation uses `node:crypto`.

## Options considered

- A hand-written `core.gen.ts` could drift from the core contract and no one would see it.
- A separate command for the core would give authors two commands for one job.

## Decision

The emitter writes `core.gen.ts` from `core.contract.yaml`, as it does for each contract.
`core.implementation.ts` holds the hand-written primitives of the core.
The repository commits `core.gen.ts`.
The build fails when the committed `core.gen.ts` is different from what the emitter writes.
The snapshot update command also writes `core.gen.ts`.
The build type-checks the generated files with the Node.js types, from the `@types/node` 24 dev dependency.

## Consequences

Each change to the core contract or the emitter needs `core.gen.ts` written again.
A change to the emitter shows as a diff in `core.gen.ts` in review.
The core depends on Node.js, through `node:crypto` and the Node types.

## Code

- [`src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
- [`src/contracts/core.generated.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.generated.ts)
- [`src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/gate.ts)
- [`src/check-build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/check-build.ts)
- [`src/model/update-snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/update-snapshots.ts)
- [`package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/package.json)
