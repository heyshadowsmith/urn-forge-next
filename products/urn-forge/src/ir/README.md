# URN Forge IR

This directory contains the code that turns a checked contract into `CapabilityDomainModel`, the normalized model that every emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the shape, the invariants and the derivations.
- [`normalize.ts`](normalize.ts) builds the model from a checked contract, sorts the shape fields by name, and gives each element its permanent URN.
- [`ratchet.ts`](ratchet.ts) compares the locked sections of each ratcheted contract or model with its snapshot, and reports each section that differs and each one with no snapshot.
- [`ratchet.gen.ts`](ratchet.gen.ts) holds the boundary that the build generates from `urn:domain:urnforge:ratchet`, which checks each verdict of the ratchet.
- [`ratchet.core.gen.ts`](ratchet.core.gen.ts) holds the signature of each derivation of that contract.
- [`ratchet.core.ts`](ratchet.core.ts) holds the logic of each derivation, such as `findChangedSections`, which compares the sections as canonical JSON.
- [`snapshots.ts`](snapshots.ts) lists the ratcheted contracts and reads each one with its snapshot from the disk.
- [`update-snapshots.ts`](update-snapshots.ts) writes the snapshot of each ratcheted contract and of each ratcheted model, and writes `core.gen.ts` and the files of each contract in `SELF_HOSTED_DOMAIN` again.
- [`json.ts`](json.ts) writes a value as JSON with sorted keys and exact integers, so the same model always gives the same bytes.
