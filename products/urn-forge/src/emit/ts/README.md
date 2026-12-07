# URN Forge TypeScript Emitter

This directory contains the emitter that turns the normalized model into TypeScript files.

## Contents

- [`emit.ts`](emit.ts) writes a branded Valibot type for each shape field and a `parse<Capability>()` function, each with a doc comment.
- [`rules.ts`](rules.ts) compiles each invariant into TypeScript, with only the exact-decimal helpers that the rule uses.
- [`signatures.ts`](signatures.ts) writes a function type for each derivation, and the starting text of the agent's core file.
- [`write.ts`](write.ts) writes the generated files on each build, and creates the agent's core file only when no such file exists.
