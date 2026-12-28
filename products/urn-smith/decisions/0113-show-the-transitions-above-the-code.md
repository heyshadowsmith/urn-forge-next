# 0113: Show the transitions above the code

Status: accepted

Date: 2026-12-27

PR: [#349](https://github.com/heyshadowsmith/urn-forge-next/pull/349)

## Context

Since [decision 0112](0112-check-each-transition-in-the-generated-function.md) a generated function refuses a change of state that no lifecycle lists.
An agent that writes the implementation finds the list only in the contract, or in an error after it wrote the code.
In three recorded runs, two agents read only the stub before they wrote their code, and one read only the generated file.

## Options considered

- Lines in the generated file only would miss an agent that reads just the stub.
- Full descriptions in the stub would repeat a text that gets old when the contract changes.

## Decision

The generated file shows the list in the comment of each operation in `transitions`, and of each condition of its guards:

- `@transition` gives one entry, such as `suspend-account: from active, to suspended`.
- `@refuse` gives the states that no entry of the operation has in `from`.
- `@initial` gives the initial states, above an operation that makes a new value.

The stub of the implementation shows the same lines as arguments of `missing`, the placeholder that the agent replaces with code.
They are not comments there, because [decision 0007](https://github.com/heyshadowsmith/urn-forge-next/blob/main/knowledge/decisions/0007-ban-code-comments.md) bans comments in the files of an agent.

A condition has a `@refuse` line only when it alone decides the refusal, because each of several conditions can refuse a different state.
A condition whose output gives the value back in another state does not count, because it refuses nothing.

## Consequences

The lines leave the stub when an agent writes the code, so they cannot get old.
A change to a lifecycle now also changes the comments of the generated file.

## Code

- [`products/urn-smith/src/emit/typescript/state-tags.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/state-tags.ts)
- [`products/urn-smith/src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`products/urn-smith/src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
