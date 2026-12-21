# 0034: Match generated files by their full name

Status: accepted

Date: 2026-12-20

PR: [#269](https://github.com/heyshadowsmith/urn-forge-next/pull/269)

## Context

[Decision 0025](0025-allow-doc-comments-in-generated-files.md) lets a generated file carry comments.
[Decision 0026](0026-score-generated-files-at-tier-1.md) scores a generated file at tier 1 in the risk scan.
[Decision 0027](0027-allow-unused-underscore-parameters-in-generated-files.md) lets a generated file keep unused parameters whose names start with `_`.
All three decisions find a generated file by the globs `*.gen.*` and `*_gen.*`.
[Product decision 0068](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0068-name-each-generated-file-in-full.md) renames each generated file to `<name>.generated.<ext>`, or to `<name>_generated.<ext>` in Go and Rust.
The short marker gen no longer matched the spelled-out names of its siblings, such as `<domain>.implementation.ts`, `<domain>.contract.yaml` and `<domain>.model.json`.
A blind read test picked the full word generated.
The records 0025, 0026 and 0027 have the status `amended by 0034`.

## Options considered

- Keeping the gen globs would stop linting and scoring the renamed files as generated files.
- Matching both the gen and the generated globs would leave two names for one kind of file.
- Naming the operation has-generated-marker read as a marker inside the file in a blind read test.
- Matching only TypeScript names would drop the Go and Rust files that the globs cover.

## Decision

`eslint.config.ts` sets `local/no-comments` to off for the globs `*.generated.*` and `*_generated.*`.
For the same globs, it accepts an unused parameter whose name starts with `_`.
`risk-map.yml` puts `*.generated.*` and `*_generated.*` at tier 1.
The no-comments operation `has-generated-file-name` replaces `has-gen-marker`, and skips each file that the build can write.
The tool build check reports each `<name>.generated.ts` file in a tool folder that the build no longer writes.
The records 0025, 0026 and 0027 do not change, except for their status.

## Consequences

A file with the old gen name is now linted and scored as hand-written code.
A comment in a file with the old gen name now fails the no-comments rule.

## Code

- [`eslint.config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/eslint.config.ts)
- [`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml)
- [`tools/risk-scan/risk-map.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/risk-map.test.ts)
- [`tools/eslint-plugin-no-comments/no-comments.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/no-comments.contract.yaml)
- [`tools/eslint-plugin-no-comments/generated.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/generated.test.ts)
- [`tools/tool-build/tool-build.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/tool-build.implementation.ts)
