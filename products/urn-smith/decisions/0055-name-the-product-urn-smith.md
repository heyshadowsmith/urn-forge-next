# 0055: Name the product URN Smith

Status: accepted

Date: 2026-12-16

PR: [#202](https://github.com/heyshadowsmith/urn-forge-next/pull/202)

## Context

The product gets the name URN Smith before its first release.
[Decision 0054](0054-name-the-product-in-each-urn.md) moves each URN of the product to `urn:urn-smith:`.
The folder of the product and the Vale style already have the new name.
The command, the package and the docs continue to use URN Forge.

## Options considered

- The product, command, package, folders and docs all take the name URN Smith before the first release.
- Only the published package takes the new name, and the repository keeps URN Forge inside.

## Decision

The product has the name URN Smith.
Its command is `urn-smith`, its package is `urn-smith`, and its folder is `products/urn-smith`.
The Vale style of the repository is `urn-smith`, with the same rules as before.
The runtime starts the text of each problem with `urn-smith:shape:` or `urn-smith:rule:`.

The GitHub repository and the Vercel projects keep their names.
The older records keep the name URN Forge as history.
In these records, read the name URN Forge as URN Smith.
Read a path in the old folder of the product as the same path in `products/urn-smith`.
The links in these records go to the new folder.

## Consequences

A user and a contributor see one name, URN Smith, in the command, the package and the docs.

## Code

- [`products/urn-smith/package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/package.json)
- [`products/urn-smith/src/shell/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`.vale.ini`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/.vale.ini)
