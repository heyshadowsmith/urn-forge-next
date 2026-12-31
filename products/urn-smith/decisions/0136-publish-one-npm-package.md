# 0136: Publish one npm package

Status: accepted

Date: 2026-12-31

PR: [#374](https://github.com/heyshadowsmith/urn-forge-next/pull/374)

## Context

The commands ran only in a copy of the repository.
Node.js runs no TypeScript from an installed package, so a package needs compiled code.
[Decision 0034](0034-build-the-tools-with-the-public-command.md) says that a package could replace the files of each tool, and leaves the package open.

## Options considered

- Splitting it into more packages now would make the JSON model a public promise too early.

## Decision

The first release is one npm package, `urn-smith`, with the TypeScript target in it.
People install it, and run its one command, `urn-smith`.
The package gives no functions to import, so only the commands and the files that they write are a promise.

The package splits when work on a Go or Rust target starts.
The names of the parts are then `@urn-smith/compiler` and `@urn-smith/typescript`.
No part has the name `@urn-smith/core`, because each contract already names `urn:urn-smith:core`, which has its own version.
After the split, `urn-smith` stays the package that people install, and it brings the other parts.

The package needs Node.js 24 or newer.
`typescript` is a dependency of the package, and no longer a peer dependency.
This record changes that part of [decision 0044](0044-grade-each-core-with-scenarios.md) and of [decision 0045](0045-change-each-core-with-the-typescript-compiler.md).

The `--version` option prints the version of the package.
A person publishes each version.

## Consequences

A project can hold two versions of TypeScript, its own and the one of URN Smith.

## Code

- [`products/urn-smith/src/shell/write-package.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/write-package.ts)
- [`products/urn-smith/package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/package.json)
- [`products/urn-smith/src/contracts/command-line.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/command-line.contract.yaml)
