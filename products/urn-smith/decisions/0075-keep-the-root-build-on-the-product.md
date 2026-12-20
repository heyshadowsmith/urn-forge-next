# 0075: Keep the root build on the product

Status: accepted

Date: 2026-12-20

PR: [#277](https://github.com/heyshadowsmith/urn-forge-next/pull/277)

## Context

The root `build` script ran the `build` script of each workspace, and then [the tool build check](https://github.com/heyshadowsmith/urn-forge-next/blob/main/knowledge/tool-build.md) ([decision 0037](0037-check-the-tool-files-from-the-repository.md)).
The `build` script of the `urn-smith` workspace runs [the product build](https://github.com/heyshadowsmith/urn-forge-next/blob/main/knowledge/product-build.md).
The `build` scripts of the `knowledge` and `products/docs` workspaces build the two VitePress sites.
So `npm run build` checked the product and also built the docs sites.
The human wants `npm run build` to be about the product, with the docs sites second to it.

A commit that changed only Markdown ran `lint:markdown`, `lint:prose` and `build` in `check-commits`, because the sites build from Markdown.
[Knowledge decision 0031](https://github.com/heyshadowsmith/urn-forge-next/blob/main/knowledge/decisions/0031-check-each-commit-with-the-scripts-it-needs.md) set this list.
The record 0037 has the status `amended by 0075`.

## Options considered

- Making build the sites and the product script check:built-files would put the sites first.
- Keeping the sites in build made each code check wait for two VitePress builds.
- Dropping the sites from check-commits would let a Markdown commit break a site unseen.

## Decision

The root `build` script runs only the `build` script of the `urn-smith` workspace, and then the tool build check.
The new root `build:sites` script runs the `build` script of the `knowledge` and `products/docs` workspaces.
The `build` script of each site does not change, so Vercel builds each site as before.

The `checks-of-commit` operation of the pr-prep contract gives `build:sites`, not `build`, to a commit that changes only Markdown.
Such a commit runs `lint:markdown`, `lint:prose` and `build:sites`.
All other commits run `test`, `lint`, `lint:markdown`, `lint:prose`, `build` and `build:sites`.
The record 0037 does not change, except for its status.

## Consequences

npm run build no longer builds the docs sites, and npm run build:sites builds them.
A Markdown-only commit no longer runs the product build or the tool build check.
A code commit runs one more column, build:sites, in check-commits.

## Code

- [`package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/package.json)
- [`tools/pr-prep/pr-prep.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/pr-prep.contract.yaml)
- [`tools/pr-prep/check-commits.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/pr-prep/check-commits.ts)
