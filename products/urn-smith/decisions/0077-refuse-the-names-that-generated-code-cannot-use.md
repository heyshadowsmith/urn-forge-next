# 0077: Refuse the names that generated code cannot use

Status: amended by 0084

Date: 2026-12-22

PR: [#290](https://github.com/heyshadowsmith/urn-forge-next/pull/290)

## Context

A generated file imports each contract that it uses under the name of its domain.
So a domain `class` gave a file that did not parse.
A domain or an operation named `rt` took the name of the runtime that each generated file imports.
A type parameter `rt` hid that runtime.
The emitter wrote an operation `delete` as `delete_`, but the scenario run looked for `delete`, so correct code failed its scenarios.
The commands `check` and `build` accepted each of these contracts.

## Options considered

- The check refuses each of these names, so the author picks one that works.

## Decision

The rule `free-generated-name` of [decision 0076](0076-refuse-two-parts-that-give-one-generated-name.md) also refuses a name that the generated code cannot use.
It applies to a domain, an operation, a `let`, an `each` and a type parameter.
The refused names are:

- the reserved words of JavaScript, and `arguments` and `eval`.
- the type operators `infer`, `keyof`, `readonly` and `unique` of TypeScript.
- `core`, `implementation`, `input`, `rt`, `then` and `v`.

The rule `free-domain-name` already refuses the domain `core`.
The rule `bound-name` already refuses a `let` or an `each` named `input`.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: a contract has no `let` and no `each`, so the rule `bound-name` is gone.

The rule `free-generated-name` also refuses a part whose generated name is the domain of a contract in `uses`.
The rule does not apply to the core contract, because its operation `if` is part of the language.
A type parameter can equal a function, a schema factory or a rule of its file, or the domain of a contract in `uses`.
The emitter then adds a trailing `_`, as it does for a `let`.

## Consequences

A contract that uses one of these names now fails check until the author renames it.
The check also refuses some names that would work, so that one list covers every place.
A definition can still have one of these names, because its type starts with a capital.

## Code

- [`products/urn-smith/src/emit/typescript/names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/names.ts)
- [`products/urn-smith/src/contract/generated-names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/generated-names.ts)
