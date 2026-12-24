# 0094: Reach more inputs in the property run

Status: accepted

Date: 2026-12-24

PR: [#321](https://github.com/heyshadowsmith/urn-forge-next/pull/321)

## Context

[Decision 0044](0044-grade-each-core-with-scenarios.md) says that the property run gives the implementation 100 generated inputs from a seed.
Those inputs came from small fixed sets.
The numbers were whole, the dates were in January 2000, and the lists had at most 3 items.
So an implementation passed when it did not round, or gave a 32nd of January.

The run also made each input from the input type only.
When a rule of the contract or a condition accepts only a few special values, the run almost never made one.
An operation with a type parameter got no input, and `test` did not say so.

## Options considered

- Thousands of random inputs would make each run slow and still seldom meet a narrow rule.
- An error for too few inputs would fail a contract whose rules are narrow on purpose.

## Decision

The property run makes the sample and the edge values first, as before.
Then it makes at most 50 inputs from the inputs of the scenarios of the operation, with small changes.
Then it makes random inputs until it has 100.

The random inputs include decimals with a fraction, and each day of many years.
They also include each character of a class, characters outside the basic plane, and now and then a longer list or map.
A text with a format and also a pattern, a length or choices gets values that meet all of them.
Each type parameter gets the first type that it allows.

The seed stays the URN and the version of the contract with the name of the operation.
So the same contract and the same scenarios give the same inputs.

When fewer than 20 different inputs are left, and the rules refused the others, `test` gives the warning `enough-generated-inputs` with the number of inputs.
The warning fails `test` only with `--strict`, which `test` now takes as `check` does.

## Consequences

An implementation that passed before can now fail, because the run reaches inputs that it never made.
A new scenario changes the generated inputs, so it can also show a failure in the property run.

## Code

- [`products/urn-smith/src/value-generator/value-generator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/value-generator.ts)
- [`products/urn-smith/src/value-generator/formats.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/formats.ts)
- [`products/urn-smith/src/value-generator/random-text.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/random-text.ts)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
