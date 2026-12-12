# URN Forge Source

This directory contains the source code of the URN Forge product.

## Contents

- [`contract/`](contract/README.md) holds the code that reads a domain contract file.
- [`emit/`](emit/README.md) holds the emitters that turn the normalized model into code for each target language.
- [`model/`](model/README.md) holds the code that turns a checked set of domain contracts into the model of each contract.
- [`check-build.ts`](check-build.ts) is the shell of the `build` script: with no argument it checks the snapshots, `core.gen.ts` and `contract-checking.gen.ts`, and builds the domain fixtures into a git-ignored folder, and with a folder it type-checks and lints that folder.
- [`cli.ts`](cli.ts) is the shell of the `urn-forge` command, with its `check` and `build` commands for domain contracts: it reads files, prints the findings and the written files, and sets the exit code.
- [`gate.ts`](gate.ts) holds the checks of the build output, of the committed generated files and of the domain fixtures.
- [`index.ts`](index.ts) is the entry point of the product, and exports its name.
