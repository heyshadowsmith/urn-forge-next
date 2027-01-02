# URN Smith Source

This directory contains the source code of the URN Smith product.

## Contents

- [`contract/`](contract/README.md) holds the code that reads a domain contract file.
- [`contracts/`](contracts/README.md) holds the own contracts of URN Smith, with their feature files, generated files, implementations and the files that `generate code` copies.
- [`emit/`](emit/README.md) holds the emitters that turn the normalized model into code for each target language.
- [`value-generator/`](value-generator/README.md) holds the reference evaluator and the value generator, which gives the values of a type at the edge of each of its rules.
- [`model/`](model/README.md) holds the code that turns a checked set of domain contracts into the model of each contract.
- [`scenarios/`](scenarios/README.md) holds the code that reads the feature files of a domain, checks their scenarios and their coverage, and runs the scenarios against the implementation.
- [`shell/`](shell/README.md) holds all code with effects, such as the command, the files, Git and the clock, and everything outside it takes values and gives values.
- [`index.ts`](index.ts) is the entry point of the product, and exports its name.
- [`paint.ts`](paint.ts) adds color to each line that the `urn-smith` command prints to a terminal.
- [`command.ts`](command.ts) reads the arguments of the `urn-smith` command, gives its exit code, and holds the form of each command.
- [`help.ts`](help.ts) holds the text of `--help`, with one page to start from and a short page for each command.
- [`wrong-usage.ts`](wrong-usage.ts) finds what is wrong in the words of a command line, and gives the command to write.
- [`next-command.ts`](next-command.ts) finds the command that must run before another one, from what is wrong in the files.
- [`cached.ts`](cached.ts) keeps a made value in a map, and makes it only once.
- [`paths.ts`](paths.ts) joins a folder with a path, and leaves an absolute path as it is.
