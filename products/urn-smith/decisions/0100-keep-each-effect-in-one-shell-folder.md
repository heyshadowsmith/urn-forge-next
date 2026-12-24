# 0100: Keep each effect in one shell folder

Status: accepted

Date: 2026-12-24

PR: [#330](https://github.com/heyshadowsmith/urn-forge-next/pull/330)

## Context

URN Smith asks its users to split a pure core from a shell with effects, and `test` refuses an implementation that is not pure.
The code of URN Smith did not keep this split.
Modules such as `run.ts`, `stubs.ts`, `changed.ts` and `build.ts` decided things, and also read files, wrote files, started workers or ran Git.

## Options considered

- A list of files that may have effects can grow without anyone noticing.
- Letting the time budget read the clock would leave one effect inside the core.

## Decision

All code with effects is in `src/shell/`.
Everything else in `src/`, except the tests, is the core: it takes values and gives values.

ESLint refuses an effect in the core.
The core can import only its own files, the pure parts of `node:path` and `node:url`, `typescript`, `valibot` and `yaml`.
It cannot import the shell, and it cannot use a global of Node.js that has an effect, `Date.now`, `Math.random` or `new Date()`.

The shell gives a time limit to the code that makes inputs, and the limit tells when the time is up.

The tools in `tools/` do not follow this rule yet.

## Consequences

The core still calls functions that the shell gives it, such as the clock and the code of the user.

## Code

- [`products/urn-smith/src/shell/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/src/shell)
- [`eslint.config.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/eslint.config.ts)
