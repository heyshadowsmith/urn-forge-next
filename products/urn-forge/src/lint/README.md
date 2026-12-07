# URN Forge Linter

This directory contains the linter that finds each comment in a TypeScript file that an agent writes, compiled from `urn:domain:urnforge:linter`.

## Contents

- [`lint.ts`](lint.ts) lints one file and runs each verdict through the boundary built from the linter contract.
- [`linter.gen.ts`](linter.gen.ts) holds the boundary that the build generates from `urn:domain:urnforge:linter`.
- [`linter.core.gen.ts`](linter.core.gen.ts) holds the signature of each derivation of that contract.
- [`linter.core.ts`](linter.core.ts) holds the logic of each derivation: `hasGenMarker` reads the gen marker of a file name, and `findComments` finds each comment with the TypeScript parser.
