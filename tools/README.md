# URN Forge Tools

This directory contains the tools that humans and AI agents write for the URN Forge repository.

## Contents

- [`docs-check/`](docs-check/README.md) checks that every fact is documented once, in the right layer.
- [`eslint-plugin-no-comments/`](eslint-plugin-no-comments) is an ESLint plugin.
- [`pr-prep/`](pr-prep) checks that each commit stands alone, lists the instruction files, and blocks a pull request until the branch is prepared.
- [`pr-summary/`](pr-summary) makes the pull request description and labels from the commits.
- [`prisk/`](prisk/README.md) scores the risk of each pull request, checks the commit message trailers, and says when to split a pull request.

## Tools

- [Ajv](https://ajv.js.org/) 8.20.0
- [ESLint](https://eslint.org/) 10.16.0
- [picomatch](https://github.com/micromatch/picomatch) 4.0.7
- [semver](https://github.com/npm/node-semver) 7.8.6
- [TypeScript](https://www.typescriptlang.org/) 6.0.3
- [YAML](https://eemeli.org/yaml/) 2.9.1
