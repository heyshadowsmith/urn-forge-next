# eslint-plugin-no-comments

This directory contains the ESLint plugin that bans comments in code and YAML files, to obey [decision 0007](../../knowledge/decisions/0007-ban-code-comments.md).

## Contents

- [`index.ts`](index.ts) holds the `no-comments` rule, which reports each comment that [`comments.ts`](comments.ts) finds and removes it as a fix.
- [`comments.ts`](comments.ts) holds `lintComments`, which runs one file through the `lint` operation and changes each problem of a flagged file to a comment position.
- [`no-comments.contract.yaml`](no-comments.contract.yaml) is the domain contract `urn:urn-smith-tools:no-comments`, which gives each file one verdict: skipped, flagged or clean.
- [`no-comments.generated.ts`](no-comments.generated.ts) holds the boundary parsers and the functions of the operations that URN Smith makes from the no-comments contract.
- [`no-comments.features/`](no-comments.features/README.md) holds the scenarios that `urn-smith verify tools/eslint-plugin-no-comments` runs against each operation of the no-comments contract.
- [`no-comments.implementation.ts`](no-comments.implementation.ts) holds the implementation of each operation of the no-comments contract, with a pure scanner of TypeScript and YAML comments.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that the no-comments boundary loads.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that the no-comments boundary loads.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core that this folder's `core.generated.ts` imports.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that this folder's core operations load.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that this folder's core operations load.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that this folder's core operations load.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that this folder's core operations load.
- [`no-comments.test.ts`](no-comments.test.ts) checks that the compiled linter finds the same comments as the parsers that ESLint uses, and that it runs each file through the boundary.
- [`fix.test.ts`](fix.test.ts) checks that the fix removes each comment of a TypeScript file and of a YAML file.
- [`generated.test.ts`](generated.test.ts) checks that a doc comment passes in a generated file, as [decision 0025](../../knowledge/decisions/0025-allow-doc-comments-in-generated-files.md) allows, and fails in any other file.
