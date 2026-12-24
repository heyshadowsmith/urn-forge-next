# 0096: Ship the time zone data with the core

Status: accepted

Date: 2026-12-24

PR: [#325](https://github.com/heyshadowsmith/urn-forge-next/pull/325)

## Context

[Decision 0032](0032-pin-the-unicode-and-tz-data-of-the-core.md) makes the zone operations read the tz database of Node.js, and fail with a version that is not the pinned one.
[Decision 0067](0067-name-the-case-folding-and-tz-files-in-full.md) names `requireTzVersion`, the function that makes them fail.
So the generated code ran only on one version of Node.js, and never in a browser.
`sha256` used `node:crypto`, which a browser does not have.
On a different Node.js, `test` blamed the implementation, and nothing named the time zone data.

## Options considered

- Comparing some known offsets with the machine would still give other answers for the offsets that it does not compare.
- Writing the data into every folder would add about 107 kB to each app, also with no time zones.

## Decision

The core reads its time zones from `time-zone-data.generated.ts`, and never from the machine.
`time-zone-table.ts` reads each zone of the pinned version from Node.js, and writes the file.
A zone is a name of the tz database or a fixed offset, so an alias that only Node.js knows, such as `PST`, is not a zone.

`build` writes the data into a folder that uses time zones, and only UTC into each other folder.
A contract that names the core definition `zone` or `time-parts` uses time zones, and so does an implementation that calls a zone operation.
When a domain needs the data and the folder does not have it, `test` reports `built-files-present`.

`sha256` computes the digest in TypeScript, with the same digests as before.
`free-domain-name` also refuses the domain `time-zone-data`.

The second version of the zone operations still reads `tzdata.zi` with its own reader, so the tests compare two separate sources.

## Consequences

The generated code gives the same answers in each browser and each Node.js version.
New time zone rules reach the users only with a new release of URN Smith.
An app that calls a zone operation only outside its implementations must name the definition `zone` in a contract.
`sha256` is slower than `node:crypto` on a long text: 1 million characters take about 0.6 seconds.

## Code

- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`products/urn-smith/src/contracts/time-zone-table.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/time-zone-table.ts)
- [`products/urn-smith/src/contracts/time-zone-data.generated.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/time-zone-data.generated.ts)
- [`products/urn-smith/src/emit/typescript/time-zone-use.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/time-zone-use.ts)
- [`products/urn-smith/src/emit/typescript/build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/build.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
