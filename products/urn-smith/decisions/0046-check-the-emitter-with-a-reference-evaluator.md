# 0046: Check the emitter with a reference evaluator

Status: amended by 0089

Date: 2026-12-13

PR: [#170](https://github.com/heyshadowsmith/urn-forge-next/pull/170)

## Context

[Decision 0044](0044-grade-each-core-with-scenarios.md) says that a reference evaluator of bodies gives the expected values of the scenarios that URN Forge generates for its own tests.
If a suite gets its expected values from the emitted code, the suite tests that code against itself.
Thus the suite cannot find a fault.
Decision 0044 does not say what the evaluator writes again, what it shares with the core, or when its answer agrees with the emitted code.

## Options considered

- Reusing the runtime Decimal lets both sides share one bug, so a wrong sum agrees with itself.
- Writing every primitive again, regex and sha256 included, costs more than it would find.
- Comparing values alone misses a body that refuses an input under the wrong rule.
- A made-up answer for hand code is a guess, so a disagreement there could be a false alarm.

## Decision

The reference evaluator reads the model of each body and calculates its answer, without the emitted code.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the evaluator calculates no body, and still checks values, rules and the output that the conditions pick.

| Part | What the evaluator does |
| --- | --- |
| Decimals | It keeps each decimal as an integer and a scale of its own. Its own code does the arithmetic and the six rounding modes, and compares the decimals. |
| Simple primitives | It writes each comparison, arithmetic, text, list and map primitive of the core again. |
| Hard primitives | It calls the core for regex matches, formats, `fold`, `sha256` and the time primitives. [Decision 0089](0089-check-each-core-operation-a-second-way.md) changes this. |
| Values | It checks each value against its definition, with the shape, the unknown keys and the rules, as the runtime does. |
| Hand code | It skips each body that reaches an operation with no body outside the core. |

The evaluator and the emitted code agree on an input when one of these conditions applies:

- The two give equal values, with each decimal at the same scale.
- The two refuse the input with the same rule URNs.
- The two fail for a reason other than a rule.

[Decision 0051](0051-compare-the-operation-each-failure-names.md) also compares the operation that each refusal names.

A test compares the evaluator and the emitted code on 25 inputs for each body.
The generator of the property run gives these inputs.
The test covers the examples, each fixtures folder, the contracts of URN Forge and each tool.

## Consequences

The evaluator shares the regex, format, fold, hash and time primitives with the core and their bugs.
A body that reaches hand-written code has no reference answer, so the evaluator skips it.
Each change to the language of bodies needs a change in the emitter and in the evaluator.
25 inputs for each body keep the suite fast, but can miss an edge that one value reaches.

## Code

- [`products/urn-smith/src/value-generator/reference-evaluator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/reference-evaluator.ts)
- [`products/urn-smith/src/value-generator/reference-evaluator.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/reference-evaluator.test.ts)
