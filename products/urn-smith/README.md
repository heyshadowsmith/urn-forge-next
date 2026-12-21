<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../docs/public/urn-smith-wordmark-reverse.svg">
  <img alt="urn:smith" src="../docs/public/urn-smith-wordmark.svg" width="315" height="48">
</picture>

# URN Smith Product

This directory contains the URN Smith product.

## Contents

- [`decisions/`](decisions/README.md) holds one record for each decision about the product.
- [`fixtures/`](fixtures/README.md) holds the contracts that the tests use as input.
- [`snapshots/`](snapshots/README.md) holds the golden snapshot of the model of each contract with a model snapshot.
- [`src/`](src/README.md) holds the source code of the product.
- [`LICENSE`](LICENSE) holds the MIT license that the npm package carries.
- [`package.json`](package.json) names the `urn-smith` workspace, makes it an ES module package, sets its Node.js version to 24 and holds its `build` script.
- [`tsconfig.json`](tsconfig.json) sets the strict TypeScript options that the source code must follow.

## Dependencies

- [Node.js](https://nodejs.org/) 24, with its [test runner](https://nodejs.org/api/test.html) and its types from [`@types/node`](https://www.npmjs.com/package/@types/node) 24
- [TypeScript](https://www.typescriptlang.org/) 6.0.3
- [Valibot](https://valibot.dev/) 1.6.0, which the generated files import
- [YAML](https://eemeli.org/yaml/) 2.9.1
