# 0114: Try each state of a lifecycle

Status: accepted

Date: 2026-12-28

PR: [#350](https://github.com/heyshadowsmith/urn-forge-next/pull/350)

## Context

Since [decision 0112](0112-check-each-transition-in-the-generated-function.md) a generated function refuses a change of state that no lifecycle lists.
But a function shows this only for an input that starts in the wrong state, and `test inputs` made such an input only by chance.
A function that refuses a state that it must accept breaks no rule, and no command asked for a scenario from that state.
A trial gave the operations of the three example lifecycles 275 wrong sets of states to accept.
Three of these wrong versions passed `test scenarios` and `test inputs`, all of them in `deactivate-account`.

## Options considered

- More random inputs alone would still leave it to chance whether a wrong state is tried.
- A scenario for each refused state too would ask authors for many scenarios that inputs can cover.

## Decision

Three commands use the lifecycles of a contract:

- `check scenarios` refuses a scenario that expects a change of state that no lifecycle lists, under the rule `listed-transition`.
- `check coverage` asks for one scenario for each `from` state of an operation, under the new rule `covered-transition`.
- `test inputs` tries each operation that gives the subject back from every state, also from the states that it must refuse.

With these changes, and with the two scenarios that `check coverage` asked for in the account example, none of the 275 wrong versions passes.

## Consequences

A contract with a lifecycle can now need more scenarios before check coverage passes.
Each run of test inputs makes a few more inputs for an operation that changes a state.

## Code

- [`products/urn-smith/src/scenarios/states.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/states.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/judge.ts)
