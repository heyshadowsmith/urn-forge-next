# URN Smith Tools

This directory contains the tools that humans and AI agents write for the URN Smith repository.

## Contents

- [`clause-check/`](clause-check/README.md) checks that each refusal in the code names a clause of a contract.
- [`docs-check/`](docs-check/README.md) checks that the docs give each fact one time, in the correct layer.
- [`doctor/`](doctor/README.md) checks that the tools and settings that the repository needs are available.
- [`eslint-plugin-no-comments/`](eslint-plugin-no-comments/README.md) is an ESLint plugin that bans comments.
- [`github-retry/`](github-retry/README.md) sends the GitHub API calls of the pull request scripts, and tries a call again when it fails for a short time.
- [`pr-prep/`](pr-prep/README.md) checks the finished code of a branch, lists the instruction files, and blocks a pull request until someone prepares its branch.
- [`pr-summary/`](pr-summary/README.md) makes the pull request description and labels from the commits.
- [`risk-scan/`](risk-scan/README.md) scores the risk of each pull request, checks the commit message trailers, and says when to split a pull request.
- [`tool-build/`](tool-build/README.md) checks that the files of each tool are the same as the files that the public command of URN Smith writes.
- [`why-ledger/`](why-ledger/README.md) records each answer of the human, and checks that each why comes from one.
- [`full-checks.ts`](full-checks.ts) turns on the full checks for all tools and for the tests.

## Dependencies

- [ESLint](https://eslint.org/) 10.16.0
- [picomatch](https://github.com/micromatch/picomatch) 4.0.7
- [semver](https://github.com/npm/node-semver) 7.8.6
- The [URN Smith runtime](../products/urn-smith/src/contracts/README.md): each tool reads its values with its own copy, so all tools refuse the same values and give each broken rule
- [TypeScript](https://www.typescriptlang.org/) 6.0.3
- [Valibot](https://valibot.dev/) 1.6.0, which `github-retry/` imports to check the input of each retry
- [YAML](https://eemeli.org/yaml/) 2.9.1
