# URN Forge TypeScript Emitter

This directory contains the emitter that turns the normalized model into the text of a `<name>.gen.ts` file.

## Contents

- [`emit.ts`](emit.ts) writes a branded Valibot type for each shape field and a `parse<Capability>()` function, each with a doc comment.
