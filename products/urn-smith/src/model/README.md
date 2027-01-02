# URN Smith Model

This directory contains the code that turns a checked set of domain contracts into the model of each contract, which each emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the uses, the definitions, the rules, the operations and their types.
- [`normalize.ts`](normalize.ts) builds the model of each file of a checked set with no errors, and the model of the core contract.
- [`parts.ts`](parts.ts) reads the URN of a part and names the core rules that the code reads.
- [`reachable.ts`](reachable.ts) gives all that a start reaches, one step after another.
- [`find.ts`](find.ts) finds the part that a URN or a type names in the models, and gives the types that a definition uses.
- [`required.ts`](required.ts) gives the names of the properties that the rules of a definition require.
- [`state-changes.ts`](state-changes.ts) gives the lifecycles whose state an output of an operation can change, with the place of the state before, and the models that permit only one state.
- [`json.ts`](json.ts) writes a value as JSON with sorted keys and exact integers, so the same model always gives the same bytes.
- [`compare-snapshots.ts`](compare-snapshots.ts) gives the snapshot text of a model, compares the sections of each model with its snapshot as canonical JSON, and reports each changed section and each model with no snapshot.
