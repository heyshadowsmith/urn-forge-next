# 0041: Refuse effects in the core with ESLint

Status: accepted

Date: 2026-12-24

PR: [#330](https://github.com/heyshadowsmith/urn-forge-next/pull/330)

## Context

[Decision 0100 of the product](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0100-keep-each-effect-in-one-shell-folder.md) keeps each effect of URN Smith in one shell folder.
Without a check, a later change can put an effect back into the core.

## Options considered

- A test could read the imports of each file, but an author would see the problem only later.
- Node.js could refuse effects while the code runs, but only for the code that a test reaches.

## Decision

ESLint refuses effects in the core of URN Smith.
The rule applies to each TypeScript file in `products/urn-smith/src/`, except the shell folder and the tests.
A test puts each kind of effect into a core file and expects ESLint to refuse it.

## Consequences

The rule knows effects by their names, so code that hides an effect on purpose can still pass.

## Code

- [`eslint.config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/eslint.config.ts)
- [`products/urn-smith/src/shell/core-rule.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/core-rule.test.ts)
