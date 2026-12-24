# 0027: Lock the models with golden snapshots

Status: amended by 0074

Date: 2026-12-10

PR: [#119](https://github.com/heyshadowsmith/urn-forge-next/pull/119)

## Context

A change to the checker or the model could change what every emitter reads without anyone seeing it.
The core contract ships with URN Forge, so its model must not change by accident.

## Options considered

- Locking only the data sections would let a body change its meaning without review.
- Ratcheting the test fixtures would make each fixture edit need a snapshot update.
- A second update command would give authors two commands for one job.

## Decision

The model of the core contract has a golden snapshot in `snapshots/domain/core.ir.json`.
The snapshot locks all five sections of the model.
The build fails when a model is different from its snapshot, as it does for a capability contract.
The update command writes the snapshots of the two formats.

## Consequences

Each change to the core contract needs a snapshot update with a why.
A change to how the model is built shows as a snapshot diff in review.
Each URN Forge contract gets its snapshot when it moves to the new format.

## Code

- [`src/model/snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/snapshots.ts)
- [`src/model/compare-snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/compare-snapshots.ts)
- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/gate.ts)
