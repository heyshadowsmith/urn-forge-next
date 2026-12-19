# 0030: License URN Smith under MIT

Status: accepted

Date: 2026-12-16

PR: [#203](https://github.com/heyshadowsmith/urn-forge-next/pull/203)

## Context

URN Smith ships as an npm package, and the repository had no license.
With no license, nobody has the right to use, copy or change the code.
`urn-smith build` copies the runtime and the core files into the project of each user.
Thus the license also covers files in those projects.
`fold.gen.ts` is one of those files, and it holds data from the case folding file of Unicode.

## Options considered

- MIT lets anyone use, change and sell URN Smith, also in closed products, if they keep the notice.
- Apache-2.0 is as open as MIT and adds a patent grant, with a longer text to carry.

## Decision

The repository and the product are under the MIT license.
Shadow Smith holds the copyright.
`LICENSE` at the root and `products/urn-smith/LICENSE` hold the same text, so the npm package carries it.
Each `package.json` has the field `"license": "MIT"`.
`risk-map.yml` puts each `LICENSE` file on the `docs` Surface.
`fold.gen.ts` starts with the Unicode License V3 notice, because each copy of the data must include the notice of that license.

## Consequences

A user can put the files that URN Smith writes into any project, open or closed.

## Code

- [`LICENSE`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/LICENSE)
- [`products/urn-smith/src/smoke.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/smoke.test.ts)
- [`products/urn-smith/src/emit/domain/case-folding-table.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/case-folding-table.ts)
