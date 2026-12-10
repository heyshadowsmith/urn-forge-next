# URN Forge Domain Emitter

This directory contains the emitter that turns the model of each domain contract into TypeScript, and the runtime that its files share.

## Contents

- [`emit.ts`](emit.ts) writes the `<domain>.gen.ts` file of a contract.
- [`names.ts`](names.ts) turns each name of a contract into a PascalCase or camelCase name, and splits each URN into its parts.
- [`runtime.ts`](runtime.ts) is the runtime module that each generated file imports: the exact `Decimal`, `Failure`, `parse` and the schema helpers.
