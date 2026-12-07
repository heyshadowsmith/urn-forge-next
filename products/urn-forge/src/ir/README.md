# URN Forge IR

This directory contains the code that turns a checked contract into `CapabilityDomainModel`, the normalized model that every emitter reads.

## Contents

- [`model.ts`](model.ts) declares the types of the model: the header, the shape and the invariants.
- [`normalize.ts`](normalize.ts) builds the model from a checked contract, sorts the shape fields by name, and gives each element its permanent URN.
- [`json.ts`](json.ts) writes a value as JSON with sorted keys and exact integers, so the same model always gives the same bytes.
