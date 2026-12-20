# 0032: Pin the Unicode and tz data of the core

Status: amended by 0067

Date: 2026-12-10

PR: [#128](https://github.com/heyshadowsmith/urn-forge-next/pull/128)

## Context

The core operation `fold` maps text by Unicode case folding.
The zone operations `date`, `parts`, `from-parts` and `format-time` read the tz database.
The two sets of data change with each new release.

## Options considered

- The Unicode data of the engine would change fold with each Node.js release.
- Ignoring the tz version would let the same input give other times on other machines.
- Downloading the fold table at build time would make each build need the network.

## Decision

`fold` uses the simple case folding of Unicode 17.0.0, statuses C and S.
`fold-table.ts` downloads `CaseFolding.txt` of the pinned version and writes `fold.gen.ts`.
The file holds the version, and one pair of code points per line.
The script runs only when the Unicode pin changes.

The zone operations use Intl, and work only with version `2026c` of the tz database.
Node.js 24.21.0 has this version.
`package.json` pins Node.js 24.21.0.
With a different version in `process.versions.tz`, each zone operation throws a `Failure`.

A zone is an IANA name or a fixed `±HH:MM` offset.
`from-parts` ignores the weekday and the day of the year.
It fails on a local time that the zone skips, or that occurs two times.
`format-time` writes `Z` for an offset of 0, and fails when the offset has seconds.

## Consequences

A Node.js with another tz database makes the zone operations fail until the pin moves.
Moving the Unicode pin needs a run of `fold-table.ts` and a review of `fold.gen.ts`.
The `fold` operation gives the same result on every machine and every Node.js version.

## Code

- [`src/emit/domain/case-folding-table.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/case-folding-table.ts)
- [`src/emit/domain/case-folding.generated.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/case-folding.generated.ts)
- [`src/emit/domain/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/core.implementation.ts)
- [`package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/package.json)
