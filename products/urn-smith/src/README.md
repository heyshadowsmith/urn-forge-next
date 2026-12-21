# URN Smith Source

This directory contains the source code of the URN Smith product.

## Contents

- [`contract/`](contract/README.md) holds the code that reads a domain contract file.
- [`contracts/`](contracts/README.md) holds the own contracts of URN Smith, with their feature files, generated files, implementations and the files that the build copies.
- [`emit/`](emit/README.md) holds the emitters that turn the normalized model into code for each target language.
- [`value-generator/`](value-generator/README.md) holds the reference evaluator and the value generator, which gives the values of a type at the edge of each of its rules.
- [`model/`](model/README.md) holds the code that turns a checked set of domain contracts into the model of each contract.
- [`scenarios/`](scenarios/README.md) holds the code that reads the feature files of a domain, checks their scenarios and their coverage, and runs the scenarios against the implementation.
- [`check-build.ts`](check-build.ts) runs the checks of `gate.ts` for the `build` script, or type-checks and lints a given folder.
- [`cli.ts`](cli.ts) is the shell of the `urn-smith` command, with its `check`, `test` and `build` commands for domain contracts and their feature files: it reads files, prints the problems and the written files, and sets the exit code.
- [`gate.ts`](gate.ts) holds the checks of the build output, of the committed generated files, of the types of the source and of the test contract set.
- [`index.ts`](index.ts) is the entry point of the product, and exports its name.
- [`paint.ts`](paint.ts) adds color to each line that the `urn-smith` command prints to a terminal.
