# 0003: Lock IR sections with golden snapshots

Status: amended by 0074

Date: 2026-12-07

PR: [#74](https://github.com/heyshadowsmith/urn-forge-next/pull/74)

## Context

The normalized model, `CapabilityDomainModel`, has sections.
It holds the header, the shape and the invariants.
A later change to the compiler must not change a locked section unseen.
Something must hold the locked sections, and a procedure must say how a locked section may change.

## Options considered

- Hand-edited snapshots: A hand edit can hide a change that no contract caused.
- Inline snapshots in tests: Mixing data with test code hides which contract changed.
- One file per section: Four times the files, with no clearer diff.

## Decision

Each ratcheted contract has one snapshot file, keyed by IR section.
The ratcheted contracts are the three example contracts and every `urn:domain:urnforge:*` contract.
The update command writes every snapshot.
A locked section changes only in a reviewed pull request that updates its snapshot with the update command and says why in the commit body.

## Consequences

A change to a locked section fails CI until the update command rewrites its snapshot.
A new urnforge contract fails CI until it has a snapshot.
A new IR section joins a snapshot without changing the locked ones.
Every snapshot change sits in a reviewed pull request that says why.

## Code

- [`src/model/compare-snapshots.ts`](../src/model/compare-snapshots.ts)
- [`snapshots/`](../snapshots/README.md)
