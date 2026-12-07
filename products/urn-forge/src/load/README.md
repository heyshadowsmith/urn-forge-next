# URN Forge Loader

This directory contains the code that reads a contract file into one plain object.

## Contents

- [`parse.ts`](parse.ts) parses the YAML or JSON text of a contract file, reads each integer as a `BigInt`, and refuses a file with a different name.
- [`parser.gen.ts`](parser.gen.ts) holds the boundary that the build generates from `urn:domain:urnforge:parser`.
- [`parser.core.gen.ts`](parser.core.gen.ts) holds the signature of each derivation of that contract.
- [`parser.core.ts`](parser.core.ts) holds the logic of each derivation, such as `detectFormat`, which picks the parser from the file name.
- [`read.ts`](read.ts) reads a contract file from the disk and passes its name and text to `parse.ts`.

