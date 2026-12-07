# URN Forge Source

This directory contains the source code of the URN Forge product.

## Contents

- [`checks/`](checks/README.md) holds the checks of the references between the parts of a contract.
- [`expr/`](expr/README.md) holds the code that reads the expression of an invariant or a precondition.
- [`load/`](load/README.md) holds the code that reads a contract file.
- [`schema/`](schema/README.md) holds the code that checks a contract against the meta-schema.
- [`cli.ts`](cli.ts) is the shell of the `urn-forge` command: it reads files, prints findings and sets the exit code.
- [`index.ts`](index.ts) is the entry point of the product, and exports its name.
- [`validate.ts`](validate.ts) loads a contract, checks it against the meta-schema and runs referential checks 1 to 8, with no input or output.
