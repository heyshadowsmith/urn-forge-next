# URN Forge Source

This directory contains the source code of the URN Forge product.

## Contents

- [`checks/`](checks/README.md) holds the checks of the references between the parts of a contract.
- [`contract/`](contract/README.md) holds the code that reads a domain contract file.
- [`emit/`](emit/README.md) holds the emitters that turn the normalized model into code for each target language.
- [`expr/`](expr/README.md) holds the code that reads the expression of an invariant or a precondition.
- [`ir/`](ir/README.md) holds the code that turns a checked contract into the normalized model that every emitter reads.
- [`lint/`](lint/README.md) holds the linter that finds each comment in a file that an agent writes.
- [`load/`](load/README.md) holds the code that reads a contract file.
- [`model/`](model/README.md) holds the code that turns a checked set of domain contracts into the model of each contract.
- [`schema/`](schema/README.md) holds the code that checks a contract against the meta-schema.
- [`build.ts`](build.ts) validates one contract, then writes its TypeScript files into a folder.
- [`check-build.ts`](check-build.ts) is the shell of the `build` script: it builds the ratcheted contracts and the domain fixtures into git-ignored folders, and checks the output with the gate.
- [`cli.ts`](cli.ts) is the shell of the `urn-forge` command, with its `check` and `build` commands for domain contracts: it reads files, prints the findings and the written files, and sets the exit code.
- [`gate.ts`](gate.ts) holds the checks of the build output: the snapshot ratchet, `tsc --noEmit` with the Node.js types, ESLint, a check that each committed generated file and each tool folder is current, and a strict build of the domain fixtures.
- [`index.ts`](index.ts) is the entry point of the product, and exports its name.
- [`validate.ts`](validate.ts) loads a contract, checks it against the meta-schema and runs the referential checks, with no input or output.
