# URN Smith Workflows

This directory contains the GitHub Actions workflows that check each pull request in the URN Smith repository.

## Contents

- [`base.yml`](base.yml) fails each pull request whose base branch is not `main`.
- [`commits.yml`](commits.yml) checks each commit of the pull request on its own.
- [`docs.yml`](docs.yml) runs `docs-check` and reports the gaps on the pull request.
- [`prisk.yml`](prisk.yml) runs the tests with coverage one time, scores the risk of the pull request, writes its description and labels, and checks its title.

## Tools

- [GitHub Actions](https://docs.github.com/actions)
