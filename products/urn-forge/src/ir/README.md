# URN Forge IR

This directory contains the code that turns a checked contract into `CapabilityDomainModel`, the normalized model that every emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the shape, the invariants and the derivations.
- [`normalize.ts`](normalize.ts) builds the model from a checked contract, sorts the shape fields by name, and gives each element its permanent URN.
- [`ratchet.ts`](ratchet.ts) compares the locked sections of each ratcheted contract with its snapshot, and reports each section that differs and each contract with no snapshot.
- [`snapshots.ts`](snapshots.ts) lists the ratcheted contracts and reads each one with its snapshot from the disk.
- [`update-snapshots.ts`](update-snapshots.ts) writes the snapshot of every ratcheted contract.
- [`json.ts`](json.ts) writes a value as JSON with sorted keys and exact integers, so the same model always gives the same bytes.
