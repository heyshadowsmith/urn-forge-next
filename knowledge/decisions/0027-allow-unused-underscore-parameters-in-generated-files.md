# 0027: Allow unused parameters with a leading underscore in generated files

Status: amended by 0034

Date: 2026-12-10

PR: [#124](https://github.com/heyshadowsmith/urn-forge-next/pull/124)

## Context

[Decision 0025](0025-allow-doc-comments-in-generated-files.md) lets a generated file break the comment rule.
All the other ESLint rules continue to apply to the file.
URN Forge writes a schema factory for each generic definition of a domain contract.
The factory has one parameter for each type parameter, also for a type parameter that the schema of the definition does not use.
`@typescript-eslint/no-unused-vars` reports an error for each of these unused parameters.

## Options considered

- Turning no-unused-vars off for generated files would hide unused code in them.
- Dropping unused type parameters would change the signature of a factory for each definition.

## Decision

This decision narrows decision 0025.
In a file whose name matches `*.gen.*` or `*_gen.*`, a parameter whose name starts with `_` can stay unused.
`eslint.config.ts` sets `@typescript-eslint/no-unused-vars` with `argsIgnorePattern: '^_'` for these globs.
The emitter starts the name of each unused parameter of a schema factory with `_`.

## Consequences

An unused parameter in a generated file needs a name that starts with `_`.
ESLint still reports every other unused name in generated files.

## Code

- [`eslint.config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/eslint.config.ts)
- [`products/urn-smith/src/emit/typescript/definitions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/definitions.ts)
