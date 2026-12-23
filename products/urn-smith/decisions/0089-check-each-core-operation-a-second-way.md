# 0089: Check each core operation a second way

Status: accepted

Date: 2026-12-23

PR: [#314](https://github.com/heyshadowsmith/urn-forge-next/pull/314)

## Context

[Decision 0046](0046-check-the-emitter-with-a-reference-evaluator.md) let the reference evaluator call the core for ten hard operations.
These were the pattern match, the text formats, `case-fold`, `sha256` and the six time operations.
Thus the core was compared with itself, and a wrong answer in one of them could not show.

## Options considered

- Published test sets alone do not cover formats, patterns and time zones well enough.
- Sharing the code with the core costs nothing, but it hides each fault of the core.

## Decision

Nothing checks an operation of the core with the code of that operation.

| Operation | What checks it |
| --- | --- |
| `sha256` | The published test messages of NIST. |
| `case-fold` | The case folding of the JavaScript engine, for each code point of Unicode 17.0.0. |
| `matches-pattern-check` | A matcher that does not use the JavaScript engine. |
| `standard-format-check` | A second reader of each format, with no regular expression of the core. |
| The six time operations | A second version that reads the source text of the pinned tz database. |

The tests ask the core and the second version the same seeded questions, so each run gives the same result.
Many of the time questions are near a change of the clocks, because faults hide there.
For each of the ten operations, a test breaks the core and makes sure that the check finds it.

The reference evaluator uses its own reading of patterns and formats, and no longer imports the implementation of the core.
Until `check` holds each pattern to I-Regexp, the evaluator runs patterns with the JavaScript engine, as the core does.

The first run found a fault, which this change corrects.
When midnight occurred two times, `date` gave the second one.

## Consequences

A change to one of these operations needs the same change in its second version.
A new time zone version needs a new copy of its source file in the repository.

## Code

- [`products/urn-smith/src/value-generator/second-opinion.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/second-opinion.ts)
- [`products/urn-smith/src/value-generator/second-time.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/second-time.ts)
- [`products/urn-smith/src/value-generator/second-formats.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/second-formats.ts)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
