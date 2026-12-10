# URN Forge Product

This directory contains the URN Forge product.

## Contents

- [`contracts/`](contracts/README.md) holds the meta-schema of a capability domain contract, and three example contracts.
- [`decisions/`](decisions/README.md) holds one record for each decision about the product.
- [`fixtures/`](fixtures/README.md) holds the contracts that the tests use as input.
- [`snapshots/`](snapshots/README.md) holds the golden IR snapshot of each ratcheted contract.
- [`src/`](src/README.md) holds the source code of the product.
- [`package.json`](package.json) names the `urn-forge` workspace, makes it an ES module package, sets its Node.js version to 24 and holds its `build` script.
- [`tsconfig.json`](tsconfig.json) sets the strict TypeScript options that the source code must follow.

## Tools

- [Ajv](https://ajv.js.org/) 8.20.0, with [ajv-formats](https://github.com/ajv-validator/ajv-formats) 3.0.1
- [Node.js](https://nodejs.org/) 24, with its [test runner](https://nodejs.org/api/test.html) and its types from [`@types/node`](https://www.npmjs.com/package/@types/node) 24
- [TypeScript](https://www.typescriptlang.org/) 6.0.3
- [Valibot](https://valibot.dev/) 1.6.0, which the generated boundary parsers import
- [YAML](https://eemeli.org/yaml/) 2.9.1
