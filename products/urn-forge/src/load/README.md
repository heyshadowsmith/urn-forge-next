# URN Forge Loader

This directory contains the code that reads a contract file into one plain object.

## Contents

- [`parse.ts`](parse.ts) parses the YAML or JSON text of a contract file, reads each integer as a `BigInt`, and refuses a file with a different name.
- [`read.ts`](read.ts) reads a contract file from the disk and passes its name and text to `parse.ts`.
