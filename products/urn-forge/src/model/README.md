# URN Forge Model

This directory contains the code that turns a checked set of domain contracts into the model of each contract, which each emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the uses, the definitions, the rules, the operations, their bodies and their types.
- [`normalize.ts`](normalize.ts) builds the model of each file of a checked set with no errors, and the model of the core contract.
- [`snapshots.ts`](snapshots.ts) lists the ratcheted models, writes each one as canonical JSON with its five sections, and reads its snapshot from the disk.
