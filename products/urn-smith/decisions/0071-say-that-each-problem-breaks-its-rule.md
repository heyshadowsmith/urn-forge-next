# 0071: Say that each problem breaks its rule

Status: accepted

Date: 2026-12-20

PR: [#272](https://github.com/heyshadowsmith/urn-forge-next/pull/272)

## Context

[Decision 0057](0057-give-each-problem-a-rule-and-a-fix.md) makes the `check`, `build` and `test` commands print each problem in two lines.
The first line has the place, the severity, the URN of the rule and the message, in the shape that [decision 0024](0024-check-a-set-of-domain-contracts-from-the-command-line.md) gives it.
The second line starts with `  fix:` and gives the fix.

[Decision 0044](0044-grade-each-core-with-scenarios.md) gives the same two lines for each problem of `test`.
[Decision 0070](0070-name-each-rule-by-the-requirement-it-states.md) names each rule by what must hold, such as `known-step`.
A first line such as `triple.feature:5 error urn:urn-smith:scenario-checking:rule:known-step: Must be one of the six steps` reads as if `known-step` were the error.
The records 0044 and 0057 had the status `amended by 0070`.

## Options considered

- Keeping the rule URN before the message would still read as if the rule were the error.
- Printing "fails" before the rule would mean the same, but would not say that the rule must hold.
- Writing the URN at the end of the line would keep the message first, but hide the rule from a search.

## Decision

The `check`, `build` and `test` commands print each problem in three lines:

```text
<place> <severity>: breaks <rule URN>
  <message>
  fix: <fix>
```

The severity is `error` or `warning`.
The first line says that the place breaks the rule, because the name of the rule says what must hold.
The other lines of a problem, such as `  cause:`, `  input:` and `  change:`, follow the fix line.
One function, `problemLines` in `header.ts`, gives the lines of each problem.

The records 0024, 0044 and 0057 do not change, except for their status.
They now have the status `amended by 0071`.

## Consequences

A tool that reads the old first line of a problem must now read the rule after "breaks".
Each first line now reads as a sentence: this place breaks this rule.
One function gives the lines of every problem, so the commands cannot drift apart.

## Code

- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/cli.ts)
- [`products/urn-smith/src/emit/typescript/build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/build.ts)
- [`products/urn-smith/src/scenarios/folder.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/folder.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
