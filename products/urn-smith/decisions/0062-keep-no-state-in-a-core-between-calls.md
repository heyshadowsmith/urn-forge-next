# 0062: Keep no state in a core between calls

Status: amended by 0064, 0086

Date: 2026-12-17

PR: [#230](https://github.com/heyshadowsmith/urn-forge-next/pull/230)

## Context

[Decision 0061](0061-write-each-core-in-a-pure-subset-of-typescript.md) keeps the clock, the network, files, the machine and randomness out of each core.
But an implementation can keep a value from one call for the next, in a module-level `let` or in a `Map` that it fills.
Then the same input can give a different output.
Also, the order of the scenarios, the property run and the mutation gate can change a grade.
An alias such as `const seen = SEEN; seen.set(key, 1)` hides such a change from a reader of the code.

## Options considered

- The analyzer refuses module-level state, and the sandbox loads each core fresh for each call.

## Decision

The pure subset of [`pure-implementation`](../../docs/feature-files.md#a-pure-implementation) refuses a `let`, `var`, `using` or `await using` at the top level of a file.
It also refuses each change, in a function, to a value that the file declares or imports at the top level, or to `this`.
But the top level of a file can change its values while the file loads.
The `test` command also runs each implementation in a sandbox that loads the implementation again for each call.
Thus, a value that an alias changes is also gone in the next call.

## Consequences

A core gives the same output for the same input, in any order of the tests.
A core that must keep a value returns it in the output and takes it back as input.

## Code

- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/scenarios/sandbox.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/sandbox.ts)
