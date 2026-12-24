# URN Smith Model

This directory contains the code that turns a checked set of domain contracts into the model of each contract, which each emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the uses, the definitions, the rules, the operations and their types.
- [`normalize.ts`](normalize.ts) builds the model of each file of a checked set with no errors, and the models of the core, contract-checking and scenario-checking contracts.
- [`required.ts`](required.ts) gives the names of the properties that the rules of a definition require.
- [`json.ts`](json.ts) writes a value as JSON with sorted keys and exact integers, so the same model always gives the same bytes.
- [`compare-snapshots.ts`](compare-snapshots.ts) compares the sections of each model with its snapshot as canonical JSON, and reports each changed section and each model with no snapshot.
- [`update-snapshots.ts`](update-snapshots.ts) writes the snapshot of each model that `snapshots.ts` lists, and the `core.generated.ts`, `core-contract.generated.ts`, `contract-checking.generated.ts` and `scenario-checking.generated.ts` files.
- [`snapshots.ts`](snapshots.ts) lists the models of the core contract, the contract-checking contract, the scenario-checking contract and the example contracts, and reads their snapshots.
