# 0008: Write each number as one plain decimal

Status: accepted

Date: 2026-12-08

PR: [#96](https://github.com/heyshadowsmith/urn-forge-next/pull/96)

## Context

A domain contract states bounds, scales and counts as numbers.
A YAML reader turns a number into a binary float, which loses digits, and accepts many forms for one value.
Each number of a contract must keep its exact value, and have one reading in every target.

## Options considered

- Keeping YAML's own numbers would round any number past 17 digits into a binary float.
- Writing every number in quotes would hide numbers from YAML tools and invite typos.
- Accepting every YAML number form would give one value many spellings, and some two readings.

## Decision

A contract writes each number as a plain decimal: digits, with an optional minus sign and an optional fraction, in its shortest form.
URN Forge reads each number as an exact decimal from its source text.

The reader refuses an exponent, a hexadecimal or octal number, a plus sign, and a fraction with no digit before the point.
It also refuses `.inf`, `.nan`, leading zeros, `-0` and trailing zeros after the point.
A number holds at most 100000 digits.
Each refused number is a problem under `urn:urn-forge:contract-language:rule:plain-decimal`, at its path.

## Consequences

A contract with a number in another form gets only the plain-decimal problems, until each number is fixed.
An author writes 10, not 10.00, and states cents with the scale rule.

## Code

- [`src/emit/domain/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/runtime.ts)
- [`src/contract/read.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/contract/read.ts)
