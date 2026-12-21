# URN Smith Workflows

This directory contains the GitHub Actions workflows that check each pull request in the URN Smith repository.

## Contents

- [`base.yml`](base.yml) fails each pull request whose base branch is not `main`.
- [`docs.yml`](docs.yml) runs `docs-check` and reports the problems on the pull request.
- [`title.yml`](title.yml) checks that the pull request title is a Conventional Commits header.

## Dependencies

- [GitHub Actions](https://docs.github.com/actions)
