# 0047: Send each version to npm for approval

Status: accepted

Date: 2026-12-31

PR: [#376](https://github.com/heyshadowsmith/urn-smith/pull/376)

## Context

[Decision 0136 of the product](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/decisions/0136-publish-one-npm-package.md) makes URN Smith one npm package.
It says that a person publishes each version, and leaves the steps open.
npm can hold a version until a person approves it, and can trust one workflow of a repository without a token.

## Options considered

- Publishing straight from GitHub would make a version public before a person approves it.

## Decision

A merge to `main` that gives `products/urn-smith/package.json` a new version starts the `Release` workflow.
The workflow builds the package, installs it in an empty project and runs it on the examples.
It then sends the package to npm with `npm stage publish`, and drafts a GitHub release.
It does not run the full test suite again, because the commit check ran it before the push.

Only the job that sends the package can get the trust of npm, and that job runs no code of the repository.
GitHub holds no npm token.

## Consequences

A person approves each version on npm and then publishes the drafted GitHub release.

## Code

- [`.github/workflows/release.yml`](https://github.com/heyshadowsmith/urn-smith/blob/main/.github/workflows/release.yml)
- [`products/urn-smith/package.json`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/package.json)
