# URN Forge Model

This directory contains the code that turns a checked set of domain contracts into the model of each contract, which each emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the uses, the definitions, the rules, the operations, their bodies and their types.
- [`normalize.ts`](normalize.ts) builds the model of each file of a checked set with no errors, and the model of the core contract.
- [`json.ts`](json.ts) writes a value as JSON with sorted keys and exact integers, so the same model always gives the same bytes.
- [`ratchet.ts`](ratchet.ts) compares the sections of each model with its snapshot as canonical JSON, and reports each changed section and each model with no snapshot.
- [`update-snapshots.ts`](update-snapshots.ts) writes the snapshot of each model, the `core.gen.ts` file and the files of each contract that URN Forge hosts.
- [`snapshots.ts`](snapshots.ts) lists the models of the core contract, of the contracts of URN Forge itself and of the example contracts, and reads their snapshots.
