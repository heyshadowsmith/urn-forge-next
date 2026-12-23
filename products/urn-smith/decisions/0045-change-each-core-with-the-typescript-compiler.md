# 0045: Change each core with the TypeScript compiler

Status: amended by 0083

Date: 2026-12-13

PR: [#167](https://github.com/heyshadowsmith/urn-forge-next/pull/167)

## Context

[Decision 0044](0044-grade-each-core-with-scenarios.md) adds a mutation gate that makes small changes to the core.
It says that the mutator of TypeScript uses the TypeScript compiler API, and that `typescript` is a peer dependency of the product.
It does not say which changes the mutator makes.
A core does its arithmetic with `Decimal` methods such as `add` and `multiply`, and writes each constant as text, such as `of("2")`.

## Options considered

- A change of TypeScript operators alone misses each `Decimal` call, where a core does its arithmetic.
- A search of the text changes keys, types and imports, and makes mutants that do not compile.
- A change of number literals alone misses each constant that a core writes as `Decimal` text.
- A mutant that removes an `if` tests only one side of each branch, not the two sides.

## Decision

The mutator parses the core with the TypeScript compiler, and makes one mutant for each of these changes:

| Part of the core | Mutants |
| --- | --- |
| A comparison operator | One mutant moves the boundary, such as `>=` to `>`. One mutant negates the operator, such as `>=` to `<`. `===` becomes `!==`, and `!==` becomes `===`. |
| An arithmetic operator | `+` becomes `-`, and `-` becomes `+`. `*` becomes `/`, and `/` becomes `*`. `%` becomes `*`. |
| A call of `add`, `negate`, `multiply`, `divide`, `pow` or `sqrt` | The call becomes its receiver, so `n.add(m)` becomes `n`. |
| A boolean literal | `true` becomes `false`, and `false` becomes `true`. |
| A number, or text that reads as a decimal | It moves up one and down one, so `"10"` becomes `"11"` and `"9"`. |
| A conditional expression | One mutant changes it to its then side. A second mutant changes it to its else side. |
| An `if` statement | One mutant changes its condition to `true`. A second mutant changes its condition to `false`. |

The mutator never changes a type, an import, an export or the name of a property.
Each mutant names the line of its change, the change, and the new source of the core.
`typescript` is a peer dependency of the product, at the version that the repository uses.

## Consequences

The mutator reads one file without types, so it changes a call by its name, not by its type.
A constant gives two mutants and a comparison operator gives two, so a core gives many mutants.

## Code

- [`products/urn-smith/src/scenarios/mutate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutate.ts)
- [`products/urn-smith/src/scenarios/mutate.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/mutate.test.ts)
