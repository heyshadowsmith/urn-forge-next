# 0025: Allow doc comments in generated files

Status: amended by 0034

Date: 2026-12-07

PR: [#77](https://github.com/heyshadowsmith/urn-forge-next/pull/77)

## Context

[Decision 0007](0007-ban-code-comments.md) bans every comment in code.
URN Forge generates TypeScript files named `*.gen.ts`.
Each node in them has a doc comment with its `summary`, `domain-intent` and `agent-directives` from the contract.
The Go and Rust files it generates take the names `*_gen.go` and `*_gen.rs`.
The ban in 0007 would fail every one of these files.

## Options considered

- Ignore generated files: An ignored file is never linted, so no lint check would catch a fault in it.
- Comments in a sidecar file: Agents and editors read intent from doc comments next to the code they describe.
- Rule off for generated globs: Turns off only the comment rule, so every other rule still checks generated code.

## Decision

This decision narrows decision 0007.
A file whose name matches `*.gen.*` or `*_gen.*` may carry comments, because the compiler writes it from a contract.
`eslint.config.ts` turns `local/no-comments` off for these globs, and keeps every other rule on.

## Consequences

Code that an agent writes stays free of comments.
A file carries doc comments only if its name has a gen marker.
ESLint still checks generated files with every other rule.

## Code

- [`eslint.config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/eslint.config.ts)
- [`tools/eslint-plugin-no-comments/generated.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/eslint-plugin-no-comments/generated.test.ts)
