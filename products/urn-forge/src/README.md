# URN Forge Source

This directory contains the source code of the URN Forge product.

## Contents

- [`contract/`](contract/README.md) holds the code that reads a domain contract file.
- [`emit/`](emit/README.md) holds the emitters that turn the normalized model into code for each target language.
- [`generate/`](generate/README.md) holds the value generator, which gives the values of a type at the edge of each of its standard rules.
- [`model/`](model/README.md) holds the code that turns a checked set of domain contracts into the model of each contract.
- [`scenarios/`](scenarios/README.md) holds the code that reads the feature files of a domain, checks the values of their scenarios and runs the scenarios against the core.
- [`check-build.ts`](check-build.ts) is the shell of the `build` script, which checks the snapshots and the generated files and builds the fixtures, or type-checks and lints a given folder.
- [`cli.ts`](cli.ts) is the shell of the `urn-forge` command, with its `check`, `test` and `build` commands for domain contracts and their feature files: it reads files, prints the findings and the written files, and sets the exit code.
- [`gate.ts`](gate.ts) holds the checks of the build output, of the committed generated files and of the domain fixtures.
- [`index.ts`](index.ts) is the entry point of the product, and exports its name.
