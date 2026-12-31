<picture>
  <source media="(prefers-color-scheme: dark)" srcset="products/docs/public/urn-smith-wordmark-reverse.svg">
  <img alt="urn:smith" src="products/docs/public/urn-smith-wordmark.svg" width="315" height="48">
</picture>

# URN Smith

This repository contains the knowledge, the products and the tools that humans and AI agents use to make URN Smith.

## Contents

- [`.agents/`](.agents/README.md) holds the skills and agents that each coding agent can use.
- [`.claude/`](.claude/README.md) holds the settings of Claude Code, and links to the shared skills and agents.
- [`.github/workflows/`](.github/workflows/README.md) holds the checks that run on each pull request, and the release of the npm package.
- [`.husky/`](.husky/README.md) holds the Git hooks that check each commit.
- [`.vale/`](.vale/README.md) holds the Vale styles that check the writing.
- [`examples/`](examples/README.md) holds the example domain contracts, with their implementations, that the tests of the product build.
- [`knowledge/`](knowledge/README.md) holds the knowledge that humans and AI agents use to make the products.
- [`products/`](products/README.md) holds the products.
- [`tools/`](tools/README.md) holds the tools that check each pull request and write its description.
- [`.markdownlint-cli2.yaml`](.markdownlint-cli2.yaml) configures markdownlint, with one sentence per line.
- [`.vale.ini`](.vale.ini) applies the `urn-smith` Vale style to each Markdown file.
- [`AGENTS.md`](AGENTS.md) holds only the `@` import lines of the READMEs that each coding agent loads.
- [`LICENSE`](LICENSE) holds the MIT license of the repository and the product.
- [`commitlint.config.ts`](commitlint.config.ts) configures commitlint and its commit message trailer rules.
- [`docs-map.yml`](docs-map.yml) holds the rules of `docs-check`.
- [`eslint.config.ts`](eslint.config.ts) configures ESLint for TypeScript, JavaScript and YAML files.
- [`package.json`](package.json) lists the workspaces, the scripts and the dependencies.
- [`risk-map.yml`](risk-map.yml) holds the rules and thresholds of the risk scan.
- [`skills-lock.json`](skills-lock.json) pins the source and the version of each skill that the `skills` tool installs.
