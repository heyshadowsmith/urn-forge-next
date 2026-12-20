# 0059: Read each number of a scenario exactly

Status: accepted

Date: 2026-12-16

PR: [#210](https://github.com/heyshadowsmith/urn-forge-next/pull/210)

## Context

[Decision 0008](0008-write-each-number-as-one-plain-decimal.md) makes a contract write each number as a plain decimal, because a binary float loses digits.
[Decision 0044](0044-grade-each-core-with-scenarios.md) makes each value of a scenario a YAML doc string.
The `check` and `test` commands read a plain decimal of a doc string exactly.
They read the other YAML numbers, such as `1e3`, through a JavaScript number.
So a scenario with an expected value such as `11.0000000000000001e0` passed a core that gave 11.

## Options considered

- test refuses a number that is not a plain decimal, as a contract does, so no digit is lost.
- test reads an exponent form such as 1e3 as an exact decimal, so it means 1000 with no loss.

## Decision

The scenario-checking contract has the rule `plain-number`.
The commands refuse each doc string with a YAML number other than digits with an optional minus sign and an optional fraction.
They report the problem at the step of the doc string.
The commands continue to accept a plain decimal with trailing zeros, such as `1.50`.
It has the same value as `1.5`.

## Consequences

A scenario can no longer pass a wrong core because a float lost the digits of its value.

## Code

- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/cli-test.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/cli-test.test.ts)
