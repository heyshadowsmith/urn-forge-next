# URN Forge Domain Emitter

This directory contains the emitter that turns the model of each domain contract into TypeScript, and the runtime that its files share.

## Contents

- [`runtime.ts`](runtime.ts) is the runtime module that each generated file imports: the exact `Decimal`, `Failure`, `parse` and the schema helpers.
