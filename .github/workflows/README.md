# URN Forge Workflows

This directory contains the GitHub Actions workflows that check each pull request in the URN Forge repository.

## Contents

- [`base.yml`](base.yml) fails each pull request whose base branch is not `main`.
- [`commits.yml`](commits.yml) checks each commit of the pull request on its own.
- [`docs.yml`](docs.yml) runs `docs-check` and reports the gaps on the pull request.
- [`pr-summary.yml`](pr-summary.yml) writes the pull request description and labels from the commits, and checks the pull request title.
- [`prisk.yml`](prisk.yml) runs the tests with coverage, scores the risk of the pull request, and reports the verdict on it.

## Tools

- [GitHub Actions](https://docs.github.com/actions)
