# 0003: Lock IR sections with golden snapshots

Status: accepted

Date: 2026-12-07

PR: [#74](https://github.com/heyshadowsmith/urn-forge-next/pull/74)

## Context

Each slice of the build produces sections of the normalized model, `CapabilityDomainModel`.
Slice 1 produces the header, the shape and the invariants.
A completed slice locks the sections it produced, so a later change cannot break them unseen.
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
Each later slice adds its own sections and leaves the locked ones as they are.
Every snapshot change sits in a reviewed pull request that says why.

## Code

- [`src/ir/ratchet.ts`](../src/ir/ratchet.ts)
- [`snapshots/`](../snapshots/README.md)
