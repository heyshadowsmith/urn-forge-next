# 0013: Write each map and list in block style

Status: amended by 0120

Date: 2026-12-08

PR: [#102](https://github.com/heyshadowsmith/urn-forge-next/pull/102)

## Context

YAML has two styles for a map or a list.
Block style puts one entry on each line, and flow style puts the entries in `{}` or `[]`.
When a contract can use the two styles, each value has two forms to read and two forms to change.

## Options considered

- Allowing both styles would give each value two forms to read and to compare in a diff.
- Flow style only would put long bodies and guards on one line.
- Keeping `{}` and `[]` for empty values would leave flow style in block contracts.
- Leaving out an empty section would break the rule that each of the five sections is present.

## Decision

A contract writes each map and each list in block style, with one entry on each line.
The check refuses flow style under `urn:urn-forge:contract-language:rule:block-style`, and checks nothing else.
An empty map or list is the word `none`.
The rules of a map or a list still apply to `none`.

## Consequences

Each empty value reads like `body: none` and the `value` of an output that holds nothing.
Where a value may be a string or a list, as an argument may, `none` is the string.
A long body or guard takes one line for each entry.
It replaces the flow-style examples and empty forms in records 0007, 0009 and 0011.

## Code

- [`src/contract/read.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/read.ts)
- [`src/contract/problem.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/problem.ts)
