# 0125: Pick the inputs of the stubs by running the code

Status: accepted

Date: 2026-12-28

PR: [#363](https://github.com/heyshadowsmith/urn-forge-next/pull/363)

## Context

By [decision 0112](0112-check-each-transition-in-the-generated-function.md) the scenario stub of an operation with two or more outputs has an input only for a `from` state.
Only the implementation knows which input gives each output, so each other When step stayed empty.
Most scenario stubs had no input, and some had one that led to another output than their title said.

## Options considered

- An input in each stub would complete some scenarios that nobody wrote, so the code would test itself.

## Decision

`generate scenario-stubs` runs the implementation on generated inputs, and keeps the first input that leads to each output:

- The scenario of an output with a value has that input, and the agent writes the expected value.
- The scenario of an output with no value has an empty input, and so has each answer of an operation that a guard names.
  The lines above the first scenario show an input for each of them.

When no generated input from a `from` state leads to the output, the input stays empty and the scenario stub names the state.
When the command finds no value that a rule refuses, the scenario stub tells which of three causes it has.

## Consequences

The command takes about one and a half times as long, because it runs the code on many inputs.

## Code

- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
- [`products/urn-smith/src/value-generator/value-generator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/value-generator.ts)
