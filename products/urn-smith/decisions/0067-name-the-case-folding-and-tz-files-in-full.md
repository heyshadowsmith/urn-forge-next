# 0067: Name the case folding and tz files in full

Status: amended by 0096

Date: 2026-12-19

PR: [#268](https://github.com/heyshadowsmith/urn-forge-next/pull/268)

## Context

[Decision 0032](0032-pin-the-unicode-and-tz-data-of-the-core.md) pins the Unicode and tz data of the core.
It names the core operation `fold`, the table `fold.gen.ts` and the script `fold-table.ts`.
The pinned tz database version is `TZ` in `tz.ts`, and `needTz` makes each zone operation fail with a different version.
[Decision 0058](0058-give-each-generated-file-its-own-name.md) makes `free-domain-name` refuse the domains `core` and `fold`, the names of the generated files that `build` ships.
The short names did not say what they hold, and the reserved fold blocked a common domain word.
The records 0032 and 0058 have the status `amended by 0067`.

## Options considered

- Keeping the name fold would reserve a common domain word that users may need.
- Naming the operation fold-case would read as a verb on a fold, not on letter case.
- Keeping TZ alone would not say that the constant holds a version.
- Keeping FOLDS and foldTable inside the code would leave two names for one table.

## Decision

The core operation `urn:urn-smith:core:operation:fold` is now `urn:urn-smith:core:operation:case-fold`.
The generated code names its member `caseFold`.
The case folding table is in `case-folding.gen.ts`, and `case-folding-table.ts` writes it.
In that script, `caseFoldingTable` makes the text of the file, whose constant `CASE_FOLDS` holds the table.
`CASE_FOLD` in `core.implementation.ts` maps each code point of the table.

The pinned tz database version is `TZ_VERSION` in `tz-version.ts`.
`requireTzVersion` throws a `Failure` when the tz database of Node.js is not that version.

`build` ships `core.implementation.ts`, `core.gen.ts`, `case-folding.gen.ts`, `runtime.ts` and `tz-version.ts`.
`free-domain-name` refuses the domains `core` and `case-folding`, and accepts the domain `fold`.
The records 0032 and 0058 do not change, except for their status and the links in their code lists.

## Consequences

A contract that calls the core operation fold must now call case-fold.
A domain named fold now builds, and a domain named case-folding is refused.
An out folder from an older build keeps stale copies of fold.gen.ts and tz.ts.
Each tool folder holds case-folding.gen.ts and tz-version.ts after the next build.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/emit/typescript/build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/build.ts)
- [`products/urn-smith/src/contracts/case-folding-table.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/case-folding-table.ts)
- [`products/urn-smith/src/contracts/case-folding.generated.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/case-folding.generated.ts)
- [`products/urn-smith/src/contracts/tz-version.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/tz-version.ts)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
