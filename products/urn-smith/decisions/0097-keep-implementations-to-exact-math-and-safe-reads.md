# 0097: Keep implementations to exact math and safe reads

Status: accepted

Date: 2026-12-24

PR: [#326](https://github.com/heyshadowsmith/urn-forge-next/pull/326)

## Context

[Decision 0061](0061-write-each-core-in-a-pure-subset-of-typescript.md) lets an implementation use only a pure subset of TypeScript.
[Decision 0064](0064-call-the-code-a-user-writes-the-implementation.md) gave that rule its name, `pure-implementation`.

The subset had each member of `Math` except `random`.
But JavaScript engines give a different last digit for functions such as `Math.sin` and `Math.pow`.
An implementation could thus pass `test` in Node.js and give another decimal in a browser.
The subset also had `Math.sumPrecise`, which the pinned Node.js does not have.

The subset refused each key in brackets, also `input["women-only"]` and `points[index]`.
The read that stayed was `points.at(index)`, which reads a negative index from the end of the list.

## Options considered

- Exact decimal versions of functions such as sine would take longer, and can still come later.
- `Math.sqrt` could stay if the JavaScript standard defines it exactly, which we could not confirm.
- A note in the docs that `at` reads from the end would not stop a wrong index.

## Decision

The [pure subset](../../docs/feature-files.md#a-pure-implementation) keeps only the members of `Math` that give the same result on each computer.
It refuses the operator `**` on a number, which gives the same result as `Math.pow`.

The subset allows a key in brackets that is a text in the code, or that has a number type.
TypeScript finds the type of the key.
The names that the subset refuses after a dot are also refused in brackets.
The subset refuses a call of `at` whose index is not a number in the code.

For each line that breaks `pure-implementation`, `test` also gives the code that it found.

## Consequences

An implementation that uses inexact math, `**` on a number or `at` with a computed index now fails `test`.
An implementation has no sine, cosine or logarithm until the core has an exact decimal version.
The `test` command can take half a second longer for an implementation that uses a computed index.

## Code

- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
