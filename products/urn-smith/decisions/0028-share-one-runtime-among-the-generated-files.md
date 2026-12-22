# 0028: Share one runtime among the generated files

Status: amended by 0073

Date: 2026-12-10

PR: [#121](https://github.com/heyshadowsmith/urn-forge-next/pull/121)

## Context

Each domain contract becomes a TypeScript file that checks values and runs operations.
A contract writes each number as one exact decimal ([decision 0008](0008-write-each-number-as-one-plain-decimal.md)).
Each rule has a message, a fix and a severity (decisions [0010](0010-make-every-rule-complete-and-actionable.md) and [0023](0023-warn-on-deprecated-parts-of-other-contracts.md)).
Each contract says in `callers` what to do with a key that a caller does not know.
The same code for decimals, rule issues and failures is necessary in each generated file.

## Options considered

- A runtime copied into each generated file would repeat the same code in every file.
- JavaScript numbers would round decimals, so equal amounts could differ.
- Plain Valibot issues would lose the rule URN, the fix and the severity.

## Decision

Each generated file imports one shared runtime module, `runtime.ts`, as `rt`.

The runtime holds an exact `Decimal`: a bigint of units and a scale, always in its shortest form.
`toJSON` gives the shortest text of a decimal, and `readJson` makes each JSON number a decimal from its source text.
`parse` gives `{ ok: true, value, warnings }` or `{ ok: false, issues, warnings }`, and never throws for a bad value.
Each issue holds the `rule`, the `path`, the `message` and the `fix`.
[Decision 0082](0082-ask-for-a-scenario-that-each-rule-refuses.md) adds a field for a check that is not written yet.

A broken rule with the severity `warning` goes in `warnings`, and the value stays.
A value with an incorrect shape gives `urn:urn-forge:core:issue:type`.
A key that a `refuse-unknown` object does not list gives `urn:urn-forge:core:issue:unknown-key`, and `ignore-unknown` drops the key.
A union with a tag picks its variant by the tag, and a union with no tag picks it by the JSON type.
The rules of a value run only when its parts have no errors.
A run that fails throws a `Failure` with the operation, the reason and the issues.

## Consequences

Each generated file needs `runtime.ts` beside it to run.
A caller reads JSON with `rt.readJson` to keep each number exact.
A warning never fails a parse, so a caller must read the warnings.

## Code

- [`src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
