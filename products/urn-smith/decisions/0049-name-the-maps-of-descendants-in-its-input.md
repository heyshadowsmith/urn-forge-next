# 0049: Name the maps of descendants in its input

Status: superseded by 0084

Date: 2026-12-13

PR: [#176](https://github.com/heyshadowsmith/urn-forge-next/pull/176)

## Context

The core primitive `descendants` walks the children of a value, and a child property may hold a map of children.
At run time an object and a map are both plain records, so the caller must tell the primitive which children are maps.
The emitter passed their names as a second argument that only emitted code gave.
A scenario gives only the input of an operation, so no scenario reached the map walk, and the mutation gate could not grade it.

## Options considered

- A second argument that only emitted code passes leaves the map walk of descendants out of every scenario.
- Moving the map walk to a module outside the core grades it with unit tests, not with scenarios.
- Telling a map from an object by its value fails, as both are plain records at run time.

## Decision

The core definition `descendants-input` has an optional property `maps`, a list of the names of the child properties that hold a map of children.
`descendants` walks each map that `maps` names, in the code point order of its keys.
It walks each other child as one value or a list of values.
When a body calls `descendants` without `maps`, the emitter and the reference evaluator make the list.
This list names each map property of the type of the root.
When a body gives `maps`, the emitter and the reference evaluator use the list of the body.

## Consequences

A scenario of descendants can name its map children, so the gate grades the map walk.
The emitter still finds the map children from the type of the root, and writes them as maps.
A body may give maps itself, and the emitter then leaves it as the body wrote it.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`products/urn-smith/src/value-generator/reference-evaluator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/reference-evaluator.ts)
