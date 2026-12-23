# 0051: Compare the operation each failure names

Status: amended by 0084

Date: 2026-12-15

PR: [#192](https://github.com/heyshadowsmith/urn-forge-next/pull/192)

## Context

[Decision 0046](0046-check-the-emitter-with-a-reference-evaluator.md) compares the emitted code with the reference evaluator on values and rule URNs.
It skips each body that reaches the implementation, and the generator gives no sample of a definition with a function property.
A sample of mutants of the emitter showed three gaps that only Node tests of the emitter caught, or that no test caught:

- A call that skips the check of its input fails in the name of the callee, with the same rules.
- The gen code of an operation with no body picks its output with its guards before it calls the implementation.
- A schema that accepts any value for a function property refuses nothing.

## Options considered

- The suite compares the operation that a Failure names with the one the reference evaluator names.
- Keep comparing rules only, and record mutant 21 as equivalent for the suite.
- Build each set with its .core.ts files, run the gen function, and compare the output it picks.
- Run with the stubs, and compare only on inputs whose picked output has no value.
- The suite sends each non-function kind to a function property, with a stand-in function elsewhere.
- Keep one Node test that parses a non-function value for a function property, and expects a refusal.

## Decision

The reference evaluator names the operation of each refusal.
A cast or a check in a body takes the name of the operation of that body.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: a contract has no body, so this line applies to no operation.
The checks of the input and the output of an operation take its name.
A primitive of the core takes the name of its own operation.
A failure that is not a refusal, such as a read of a missing value, names no operation.
The two sides agree on a refusal only when they name the same rules and the same operation.

When the suite builds a set from the product fixtures, it includes the implementation file of each contract that has one.
For an operation with no body and with guards, the suite then runs the gen function.
It compares the output that the function picks with the output of the evaluator.
The suite runs the gen function only for a set whose implementation files it includes.

An operation with two or more outputs, or with rules of its input, has a function that picks its output.
The suite fails when an operation has this function and should not, or should have it and does not.
It compares the output that each of these functions picks with the output of the evaluator.

For each definition with a function property, the suite sends each kind that is not a function to that property.
It gives each other function property a stand-in function.
It compares the issues of the two sides by rule and path.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: a contract has no function type, so no definition has a function property.

## Consequences

Emitted code that fails in the name of the wrong operation fails the generated suite.
The gen code that calls hand code runs in the suite, so a wrong guard there fails it.

## Code

- [`products/urn-smith/src/value-generator/reference-evaluator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/reference-evaluator.ts)
- [`products/urn-smith/src/value-generator/agreement.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/agreement.ts)
- [`products/urn-smith/src/value-generator/suite.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/suite.test.ts)
- [`products/urn-smith/fixtures/emitter/orders.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/fixtures/emitter/orders.contract.yaml)
