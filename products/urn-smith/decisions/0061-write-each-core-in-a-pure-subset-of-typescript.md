# 0061: Write each core in a pure subset of TypeScript

Status: amended by 0064

Date: 2026-12-17

PR: [#227](https://github.com/heyshadowsmith/urn-forge-next/pull/227)

## Context

An agent writes the implementation of a domain, and scenarios, a property run and a mutation gate grade it.
That grade has a meaning only when the same input always gives the same output.
An implementation that reads the clock, a file, the network, the machine or randomness can pass today and fail tomorrow.
JavaScript makes such a read easy to hide, for example through `"".constructor.constructor`.

## Options considered

- Each core uses only a strict pure subset of TypeScript, with no exception for any core.
- A contract can mark its core as not pure, and test then skips the check of that core.
- A contract lists the modules its core may import, and the analyzer trusts them unchecked.
- The rule refuses a list of impure names, such as Date.now, and allows every other name.

## Decision

The `test` command checks each `<domain>.implementation.ts` file and each relative module that it imports, with the scenario-checking rule `pure-implementation`.
It trusts only the files that URN Smith writes or ships.
The pure subset lets an implementation use only listed globals, and only listed members of each global.
It refuses each other import and each member access with a key in brackets.
It also refuses the names `constructor`, `prototype` and `__proto__`, and the members whose result is not the same on each computer.
The runtime reads only the own properties of a value.

## Consequences

No core can read the clock, the network, a file, the machine or randomness.
The checker and the comment finder run as pure cores, with no trusted exception.

## Code

- [`products/urn-smith/src/scenarios/purity.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/purity.ts)
- [`products/urn-smith/src/contract/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/scenario-checking.contract.yaml)
- [`products/urn-smith/src/emit/domain/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/runtime.ts)
