# 0006: Describe each domain in a domain contract

Status: amended by 0073

Date: 2026-12-08

PR: [#94](https://github.com/heyshadowsmith/urn-forge-next/pull/94)

## Context

A capability domain contract checks its shape against a JSON Schema meta-schema, and states its rules as expression strings.
A second schema can disagree with the contract that it checks, and an expression string has a meaning only in the parser that reads it.
URN Forge is only as good as its contract format, so the format must have exactly one reading.

## Options considered

- A version 2 JSON Schema meta-schema keeps a second language next to the contracts, and still needs expression strings for rules.

## Decision

A domain contract describes one domain in a file named `<domain>.contract.yaml`.
The file holds five sections, each always present: `contract`, `uses`, `definitions`, `rules` and `operations`.
The `contract` header holds `namespace`, `domain`, `version`, `description`, `intent` and `compatibility`.

- `namespace` has 2 to 32 characters, and `domain` at most 63, each in lowercase words joined by hyphens, with each word starting with a letter.
- `domain` is the name of the file before `.contract.yaml`.
- `version` is `major.minor.patch`, with no suffix and no leading zero.
- `description` says what the domain is, and `intent` says why it exists, each in one line of text.
- `compatibility` holds `callers`, which is `ignore-unknown` or `refuse-unknown`.

Each problem names the URN of what it breaks, such as `urn:urn-forge:standard:rule:pattern`.
A key that a definition does not list, and a value of the wrong kind, name the URN of the definition.

## Consequences

Until the other sections have their checks, the file name, the five sections and the header are the only parts with a check.
The validate and build commands do not run this check yet.
The capability domain contracts keep working until the domain contracts replace them.

## Code

- [`src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
